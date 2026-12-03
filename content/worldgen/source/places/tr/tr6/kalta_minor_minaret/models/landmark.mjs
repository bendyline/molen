import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const tau = Math.PI * 2;
export const surfaces = {
  enamel: surface('wall', 'brick_glazed', 0.34),
  mosaic: surface('trim', 'tile_mosaic', 0.38),
  glazed: surface('trim', 'tile_glazed', 0.31),
  brick: surface('foundation', 'brick_longformat', 0.86),
  door: surface('door', 'wood_plain', 0.79),
};
const colors = palette({
  teal: '258a8c',
  bottle: '246b66',
  blueGreen: '278e9a',
  azure: '429daf',
  cyan: '52a4aa',
  shadowTile: '2e7483',
  green: '326f61',
  blue: '315b93',
  cobalt: '344e85',
  deep: '203966',
  cream: 'e8e2c8',
  ivory: 'eee7d4',
  mint: '83b5ad',
  amber: 'bc8152',
  sand: 'c0a37b',
  warmBrick: 'ae8f70',
  roof: 'a3a297',
  roofDark: '85867b',
  darkWood: '4e4032',
});
const ratio = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const grain = (n) => 0.5 + 0.5 * Math.sin(n * 17.1481 + 0.47);
const doorHalf = 0.118,
  sill = 4.32,
  spring = 6.01,
  crown = 6.87;
const archY = (angle) => spring + (crown - spring) * (1 - Math.abs(angle / doorHalf));
const radiusProfile = [
  [0, 7.1],
  [0.34, 7.08],
  [2.45, 7.0],
  [4.6, 6.87],
  [7.3, 6.7],
  [10.2, 6.51],
  [13.35, 6.3],
  [16.2, 6.1],
  [19.48, 5.87],
  [23.25, 5.64],
  [26.45, 5.43],
  [28.74, 5.26],
  [29, 5.16],
];

function radius(y) {
  if (y < 0) return radiusProfile[0][1];
  for (let i = 1; i < radiusProfile.length; i += 1) {
    const [b, r] = radiusProfile[i];
    if (y <= b) {
      const [a, q] = radiusProfile[i - 1];
      return mix(q, r, (y - a) / (b - a));
    }
  }
  return radiusProfile.at(-1)[1];
}
function point(theta, y, inset = 0, r = radius(y)) {
  return [Math.sin(theta) * (r + inset), y, Math.cos(theta) * (r + inset)];
}
const vector = (theta, ny = 0) => [Math.sin(theta), ny, Math.cos(theta)];
function ringQuad(out, slot, a, b, lo, hi, c, offset = 0, ya = lo, yb = lo) {
  const ps = [
    point(a, ya, offset),
    point(b, yb, offset),
    point(b, hi, offset),
    point(a, hi, offset),
  ];
  const r = (radius(hi) + radius(lo)) * 0.5;
  const uv = [
    [a * r, ya],
    [b * r, yb],
    [b * r, hi],
    [a * r, hi],
  ];
  out.addQuad(slot, 'metric:uv', ps, vector((a + b) * 0.5, 0.067), uv, c);
}

const bands = [
  [0, 0.34, 'brick', 'sand'],
  [0.34, 3.36, 'enamel', 'teal'],
  [3.36, sill, 'enamel', 'cyan'],
  [sill, spring, 'enamel', 'teal', 'opening'],
  [spring, 7.06, 'enamel', 'blueGreen', 'arch'],
  [7.06, 7.28, 'mosaic', 'cream'],
  [7.28, 10.18, 'enamel', 'azure'],
  [10.18, 10.38, 'glazed', 'blue'],
  [10.38, 13.37, 'mosaic', 'teal'],
  [13.37, 13.62, 'glazed', 'blue'],
  [13.62, 16.29, 'mosaic', 'cyan'],
  [16.29, 16.56, 'glazed', 'azure'],
  [16.56, 19.52, 'mosaic', 'bottle'],
  [19.52, 19.72, 'mosaic', 'sand'],
  [19.72, 23.33, 'enamel', 'blueGreen'],
  [23.33, 23.72, 'mosaic', 'cream'],
  [23.72, 25.36, 'mosaic', 'cobalt'],
  [25.36, 25.58, 'glazed', 'cream'],
  [25.58, 27.11, 'enamel', 'bottle'],
  [27.11, 27.4, 'mosaic', 'mint'],
  [27.4, 28.78, 'enamel', 'teal'],
  [28.78, 29, 'glazed', 'bottle'],
];
function angularCells(level) {
  const n = [18, 35, 56, 86][level];
  const a = [-doorHalf, 0, doorHalf];
  for (let i = 0; i < n; i += 1) {
    const t = -Math.PI + (tau * i) / n;
    if (Math.abs(t) > 0.1182) a.push(t);
  }
  a.push(Math.PI);
  return a.sort((x, y) => x - y);
}
function shaft(out, level) {
  const angles = angularCells(level);
  let low = site.baseBottomY;
  for (const [a, b, mat, color, doorMode] of bands) {
    for (let i = 1; i < angles.length; i += 1) {
      const t = angles[i - 1],
        u = angles[i],
        gate = t >= -doorHalf - 1e-7 && u <= doorHalf + 1e-7;
      if (gate && doorMode === 'opening') continue;
      const bright = grain(i * 0.29 + a * 2.3);
      let c = ratio(colors[color], color === 'cream' ? colors.sand : colors.mint, bright * 0.095);
      if (level === 0 && [10.38, 16.56].includes(a))
        c = ratio(c, colors.cream, 0.35 + 0.18 * bright);
      if (level === 0 && a === 23.72) c = ratio(c, colors.cream, 0.19);
      if (level === 0 && a === 13.62) c = ratio(c, colors.amber, 0.11 + 0.13 * bright);
      if (gate && doorMode === 'arch') ringQuad(out, mat, t, u, low, b, c, 0, archY(t), archY(u));
      else ringQuad(out, mat, t, u, low, b, c);
    }
    low = b;
  }
  for (let i = 1; i < angles.length; i += 1) {
    const a = angles[i - 1],
      b = angles[i],
      p = point(a, 29),
      q = point(b, 29);
    const r = point(a, 28.78, 0, 4.94),
      s = point(b, 28.78, 0, 4.94);
    face(out, 'glazed', [p, q, s, r], up, colors.bottle);
    face(out, 'brick', [r, s, [0, 28.78, 0]], up, i % 4 === 0 ? colors.roofDark : colors.roof);
  }
}
function tile(out, mat, a, b, lo, hi, c, offset = 0.036) {
  if (hi <= lo) return;
  ringQuad(out, mat, a, b, lo, hi, c, offset);
}
function polygon(out, mat, verts, color, offset = 0.037) {
  const coords = verts.map(([a, y]) => point(a, y, offset));
  face(out, mat, coords, vector(verts[0][0]), color);
}

function aperture(out, level) {
  const outline = [
    [-doorHalf, sill],
    [-doorHalf, spring],
    [0, crown],
    [doorHalf, spring],
    [doorHalf, sill],
  ];
  const more =
    level > 1
      ? [
          [-doorHalf, sill],
          [-doorHalf, 5.12],
          [-doorHalf, spring],
          [-doorHalf * 0.5, (spring + crown) * 0.5],
          [0, crown],
          [doorHalf * 0.5, (spring + crown) * 0.5],
          [doorHalf, spring],
          [doorHalf, 5.12],
          [doorHalf, sill],
        ]
      : outline;
  const p = (a, y, inset) => point(a, y, inset);
  for (let i = 1; i < more.length; i += 1) {
    const [a, y] = more[i - 1],
      [b, z] = more[i];
    const x = (a + b) * 0.5;
    const u = p(a, y, 0.018),
      v = p(b, z, 0.018);
    const w = p(b, z, -0.32),
      t = p(a, y, -0.32);
    face(out, 'brick', [u, v, w, t], [Math.sign(x) * -1, 0.2, 0], colors.warmBrick);
    const ax = a + Math.sign(a) * 0.027,
      bx = b + Math.sign(b) * 0.027;
    const y0 = y + (y >= spring ? 0.14 : 0),
      z0 = z + (z >= spring ? 0.14 : 0);
    face(
      out,
      'brick',
      [u, v, p(bx, z0, 0.12), p(ax, y0, 0.12)],
      vector(x),
      ratio(colors.sand, colors.warmBrick, grain(i) * 0.37),
    );
  }
  face(
    out,
    'brick',
    [
      p(-doorHalf, sill, 0.095),
      p(doorHalf, sill, 0.095),
      p(doorHalf, sill, -0.28),
      p(-doorHalf, sill, -0.28),
    ],
    up,
    colors.sand,
  );
  face(
    out,
    'door',
    outline.map(([a, y]) => p(a, y, -0.315)),
    [0, 0, 1],
    colors.darkWood,
  );
  if (level > 1)
    for (const x of [-0.075, -0.041, 0.0, 0.04, 0.074]) {
      face(
        out,
        'door',
        [
          [x * 6.55, sill + 0.05, 6.52],
          [x * 6.55 + 0.025, sill + 0.05, 6.52],
          [x * 6.55 + 0.025, 5.9, 6.48],
          [x * 6.55, 5.9, 6.48],
        ],
        [0, 0, 1],
        ratio(colors.darkWood, colors.warmBrick, 0.19),
      );
    }
}

function diamond(out, theta, y, halfWidth, halfHeight, c, level) {
  if (level < 3) {
    polygon(
      out,
      'mosaic',
      [
        [theta - halfWidth, y],
        [theta, y - halfHeight],
        [theta + halfWidth, y],
        [theta, y + halfHeight],
      ],
      c,
    );
    return;
  }
  const rows = 5;
  for (let k = 0; k < rows; k += 1) {
    const v0 = y - halfHeight + (2 * halfHeight * k) / rows;
    const v1 = y - halfHeight + (2 * halfHeight * (k + 1)) / rows;
    const width = halfWidth * (1 - 0.153 * Math.abs(k - 2) * 2);
    tile(
      out,
      'mosaic',
      theta - width,
      theta + width,
      v0 + 0.008,
      v1 - 0.008,
      ratio(c, colors.mint, 0.049 * grain(k + y)),
      0.042,
    );
  }
}

function geometricBands(out, level) {
  if (level === 0) return;
  const ns = [0, 32, 49, 61],
    nsY = [0, 3, 5, 7];
  const n = ns[level],
    rows = nsY[level];
  for (const [index, [lo, hi]] of [
    [10.49, 13.3],
    [16.64, 19.44],
  ].entries())
    for (let row = 0; row < rows; row += 1) {
      const h = (hi - lo) / rows;
      const y = lo + (row + 0.5) * h;
      for (let col = 0; col < n; col += 1) {
        const a = (tau * (col + 0.5 * (row % 2))) / n;
        const cream = ratio(
          colors.ivory,
          colors.mint,
          0.08 + 0.2 * grain(col * 0.42 + row + index),
        );
        diamond(out, a, y, (tau / n) * 0.42, h * 0.48, cream, level);
        if (level > 1 && col % 3 === 1)
          diamond(
            out,
            a + tau / (n * 2),
            y,
            (tau / n) * 0.14,
            h * 0.14,
            index === 0 ? colors.mint : colors.green,
            2,
          );
      }
    }
  for (let row = 0; row < rows; row += 1) {
    const h = (16.19 - 13.72) / rows;
    const y = 13.72 + (row + 0.5) * h;
    for (let col = 0; col < n; col += 1) {
      const a = (tau * (col + 0.5 * (row % 2))) / n;
      const alt = (col + row) % 3 === 0 ? colors.green : colors.amber;
      const c = ratio(alt, colors.sand, 0.12 + 0.22 * grain(col * 0.28 + row));
      diamond(out, a, y, (tau / n) * 0.31, h * 0.36, c, level);
    }
  }
}

function borderBands(out, level) {
  if (level === 0) return;
  const count = [0, 36, 82, 138][level];
  for (const [j, [y, h]] of [
    [7.06, 0.22],
    [10.18, 0.2],
    [13.36, 0.21],
    [16.32, 0.18],
    [19.52, 0.17],
    [23.38, 0.24],
    [25.36, 0.18],
    [27.11, 0.22],
  ].entries()) {
    for (let i = 0; i < count; i += 1) {
      const a = (tau * (i + 0.24)) / count,
        b = (tau * (i + 0.76)) / count;
      tile(
        out,
        'mosaic',
        a,
        b,
        y + 0.008,
        y + h - 0.01,
        j % 3 === 0 ? colors.ivory : colors.mint,
        0.038,
      );
    }
  }
}
function upperOrnament(out, level) {
  const n = [0, 34, 46, 54][level];
  if (level === 0) return;
  for (let i = 0; i < n; i += 1) {
    const a = (tau * i) / n,
      w = tau / n;
    const cream = i % 5 === 1 ? colors.mint : colors.cream;
    if (level === 1) {
      polygon(
        out,
        'mosaic',
        [
          [a, 24.28],
          [a + w * 0.38, 23.92],
          [a + w * 0.76, 24.34],
          [a + w * 0.41, 24.78],
        ],
        cream,
      );
      continue;
    }
    const steps = level === 2 ? 5 : 8;
    for (let k = 0; k < steps; k += 1) {
      const u = k / steps,
        v = (k + 1) / steps;
      const y = (t) =>
        24.34 + 0.42 * Math.sin(t * tau - 0.62) + 0.14 * Math.sin(2 * t * tau + 0.89);
      const p = a + w * (0.12 + u * 0.72),
        q = a + w * (0.12 + v * 0.72);
      polygon(
        out,
        'mosaic',
        [
          [p, y(u) - 0.047],
          [q, y(v) - 0.047],
          [q, y(v) + 0.047],
          [p, y(u) + 0.047],
        ],
        cream,
        0.043,
      );
      if (level === 3 && k > 0 && k < steps - 1) {
        const stem = (t) => 24.25 - 0.25 * Math.cos(t * tau + i * 0.62);
        const c = p + w * 0.082;
        const d = q + w * 0.082;
        polygon(
          out,
          'mosaic',
          [
            [c, stem(u) - 0.025],
            [d, stem(v) - 0.025],
            [d, stem(v) + 0.025],
            [c, stem(u) + 0.025],
          ],
          cream,
          0.046,
        );
      }
    }
    polygon(
      out,
      'mosaic',
      [
        [a + w * 0.31, 24.86],
        [a + w * 0.45, 24.73],
        [a + w * 0.6, 24.87],
        [a + w * 0.46, 25.0],
      ],
      cream,
      0.047,
    );
    polygon(
      out,
      'mosaic',
      [
        [a + w * 0.72, 24.04],
        [a + w * 0.94, 23.93],
        [a + w * 0.88, 24.16],
      ],
      cream,
      0.045,
    );
  }
}

function wornCeramic(out, level) {
  if (level === 0) return;
  const strips = [0, 10, 22, 36][level],
    n = [0, 29, 64, 94][level];
  for (let row = 0; row < strips; row += 1) {
    const y = 1.07 + (row * 8.91) / strips;
    const zone = y > 3.1 && y < 7.07;
    for (let i = 0; i < n; i += 1) {
      const turn = (tau * (i + 0.5 * (row % 2))) / n;
      const a = turn > Math.PI ? turn - tau : turn;
      const f = grain(row * 0.53 + i * 0.57);
      if (Math.abs(a) < doorHalf + 0.025 && y >= sill - 0.02 && y < crown + 0.13) continue;
      const center = 4.88 + 0.69 * Math.sin(turn * 3 + 0.44);
      const patch = Math.max(0, 1 - Math.abs(y - center) / 1.35);
      if (f < (zone ? 0.86 - 0.58 * patch : 0.9)) continue;
      const tint = zone
        ? ratio(colors.sand, colors.warmBrick, 0.42 * grain(i + row))
        : ratio(colors.blue, colors.azure, 0.61 * f);
      const span = (tau / n) * (0.18 + 0.13 * grain(row + i));
      tile(
        out,
        zone ? 'brick' : 'enamel',
        a - span,
        a + span,
        y,
        y + (zone ? 0.11 : 0.136),
        tint,
        0.034,
      );
    }
  }
}
function build(out, level) {
  shaft(out, level);
  aperture(out, level);
  geometricBands(out, level);
  borderBands(out, level);
  upperOrnament(out, level);
  wornCeramic(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
