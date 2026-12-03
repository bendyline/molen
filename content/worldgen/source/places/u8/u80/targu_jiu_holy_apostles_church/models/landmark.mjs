import { readFileSync } from 'node:fs';
import {
  areaSign,
  block,
  edge,
  face,
  mix,
  palette,
  panel,
  ring,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const { outline, profile } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const {
  wallEaves,
  baseElevation,
  facadeX,
  facadeZ,
  entryY,
  stairToeY,
  portico,
  mainDrum,
  westDrums,
} = profile;
const c = palette({
  wall: 'e3d7ae',
  shade: 'dccfab',
  arch: 'f0ead8',
  warm: 'd3bd8b',
  ivory: 'e9e5d8',
  plinth: '777e83',
  blue: '7c838a',
  gray: 'aaa99e',
  column: 'b9b9ae',
  jamb: 'b5ab91',
  oxblood: '7d3a43',
  red: '914951',
  redShade: '74363d',
  seam: '925055',
  redCap: '843f4d',
  shadow: '523036',
  dark: '222f37',
  black: '242729',
  glass: '394650',
  joint: '626568',
  grayiron: '484a4a',
  yellow: 'cfa451',
  burntOrange: 'bd7654',
  olive: '626a4d',
  brown: '795448',
  darkRed: '854742',
  halo: 'e1b865',
  skin: 'd9ac8f',
  ink: '565550',
  wood: 'ae7744',
  woodLite: 'bf9159',
  woodDark: '7f5942',
});
export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.93),
  rhythm: surface('trim', 'stone_limestone', 0.87),
  granite: surface('foundation', 'stone_granite', 0.88),
  copper: surface('roof', 'metal_standing_seam', 0.79, 0.11),
  door: surface('door', 'wood_vertical', 0.83),
  painted: surface('trim', 'metal_painted', 0.78, 0.09),
  pane: surface('trim', 'metal_painted', 0.78, 0.09),
};
const sign = areaSign(outline);
const wall = (i) => edge(outline[i], outline[(i + 1) % outline.length], sign);
const west = { normal: [-1, 0, 0], p: (z, y, d = 0) => [facadeX - d, y, z] };
const box = (o, k, p, y, w, d, h, color) =>
  block(o, k, p[0] - w / 2, y, p[1] - d / 2, w, h, d, color);
const coords = (w, polygon, d) => polygon.map(([x, y]) => w.p(x, y, d));
const flat = (o, k, w, polygon, color, d = 0) => face(o, k, coords(w, polygon, d), w.normal, color);
const rectangle = (u, y, half, height) => [
  [u - half, y],
  [u + half, y],
  [u + half, y + height],
  [u - half, y + height],
];
function contour(u, y, half, height, n) {
  const spring = y + height - half;
  return [
    [u - half, y],
    [u + half, y],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [u + half * Math.cos(a), spring + Math.sin(a) * half];
    }),
  ];
}
function ellipse(u, y, xr, yr, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [u + xr * Math.cos(a), y + yr * Math.sin(a)];
  });
}
function triangulated(o, k, w, base, holes, color, d = 0) {
  const points = base.concat(...holes),
    offsets = [];
  let start = base.length;
  for (const hole of holes) {
    offsets.push(start);
    start += hole.length;
  }
  const tri = earcut(points.flat(), offsets);
  for (let i = 0; i < tri.length; i += 3)
    flat(
      o,
      k,
      w,
      tri.slice(i, i + 3).map((j) => points[j]),
      color,
      d,
    );
}
function surround(o, k, w, u, y, half, h, n, border, fill, details) {
  const hole = contour(u, y, half, h, n);
  const outer = contour(u, y - border, half + border, h + 2 * border, n);
  for (let i = 0; i < hole.length; i++) {
    const j = (i + 1) % hole.length,
      a = hole[i],
      b = hole[j];
    flat(o, 'rhythm', w, [a, b, outer[j], outer[i]], c.arch, 0.034);
    const middle = w.p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const inward = w.p(u, y + h * 0.52).map((v, k) => v - middle[k]);
    face(
      o,
      'rhythm',
      [w.p(...a, 0.034), w.p(...b, 0.034), w.p(...b, -0.086), w.p(...a, -0.086)],
      inward,
      c.jamb,
    );
  }
  flat(o, k, w, hole, fill, -0.086);
  if (details) {
    for (const level of [0.33, 0.64]) {
      const q = y + h * level;
      panel(o, 'painted', w, u - half * 0.97, u + half * 0.97, q, q + 0.025, -0.071, c.grayiron);
    }
  }
}
function medallion(o, w, u, y, r, lod, variant) {
  const shape = contour(u, y, r, r * 2.72, lod > 1 ? 6 : 4),
    tint = [c.olive, c.darkRed, c.brown][variant % 3];
  flat(o, 'rhythm', w, shape, c.halo, 0.053);
  flat(o, 'painted', w, contour(u, y + 0.044, r * 0.82, r * 2.46, 6), tint, 0.056);
  if (lod > 1) {
    flat(o, 'painted', w, ellipse(u, y + r * 1.73, r * 0.42, r * 0.47, 7), c.halo, 0.059);
    flat(o, 'painted', w, ellipse(u, y + r * 1.69, r * 0.24, r * 0.3, 7), c.skin, 0.062);
    flat(
      o,
      'painted',
      w,
      [
        [u - r * 0.47, y + r * 0.48],
        [u + r * 0.5, y + r * 0.49],
        [u + r * 0.27, y + r * 1.34],
        [u - r * 0.24, y + r * 1.34],
      ],
      variant % 2 ? c.burntOrange : c.ink,
      0.062,
    );
  }
}
function glazingFor(i, w) {
  if (i === 0 || w.length < 2.2) return [];
  if (i === 1 || i === 20)
    return [1.9, 4.9, 7.7]
      .filter((u) => u < w.length - 0.9)
      .map((u) => ({ u, y: 3.13, r: 0.48, h: 3.65 }));
  if ([4, 5, 7, 9, 10, 12, 13, 16, 18, 19].includes(i))
    return [{ u: w.length * 0.52, y: 3.17, r: 0.43, h: 3.43 }];
  return [];
}
function body(o, lod) {
  const n = [3, 3, 8, 12][lod];
  for (let i = 0; i < outline.length; i++) {
    const w = wall(i),
      windows = glazingFor(i, w);
    const active = lod ? windows : [];
    const y = i === 0 ? wallEaves + 0.25 : wallEaves;
    panel(o, 'granite', w, 0, w.length, baseElevation, 0.52, 0, c.plinth);
    triangulated(
      o,
      'plaster',
      w,
      rectangle(w.length / 2, 0.52, w.length / 2, y - 0.52),
      active.map((v) => contour(v.u, v.y, v.r, v.h, n)),
      i % 4 === 2 ? c.shade : c.wall,
    );
    panel(o, 'granite', w, 0, w.length, 2.57, 2.87, 0.062, c.blue);
    if (lod) panel(o, 'rhythm', w, 0, w.length, y - 0.33, y - 0.028, 0.072, c.ivory);
    if (!lod)
      for (const { u, y, r, h } of windows.slice(0, 1))
        flat(o, 'pane', w, contour(u, y, r, h, 3), c.dark, 0.018);
    if (lod) panel(o, 'rhythm', w, 0, w.length, y - 1.67, y - 1.47, 0.071, c.warm);
    for (const { u, y, r, h } of active)
      surround(o, 'pane', w, u, y, r, h, n, lod ? 0.107 : 0.08, c.glass, lod > 1);
    if (lod && i !== 0) {
      const k = Math.max(1, Math.round(w.length / (lod === 1 ? 2.12 : 0.86)));
      const r = Math.min(0.31, w.length / (2 * k) - 0.07);
      if (r > 0.09)
        for (let q = 0; q < k; q++)
          medallion(o, w, ((q + 0.5) * w.length) / k, y - 1.41, r, lod, q + 3 * i);
    }
  }
}
function trimPath(o, k, w, points, width, color, d) {
  for (let i = 0; i < points.length - 1; i++) {
    const [[x, y], [u, v]] = [points[i], points[i + 1]];
    const len = Math.hypot(u - x, v - y),
      a = (width * (y - v)) / len,
      b = (width * (u - x)) / len;
    flat(
      o,
      k,
      w,
      [
        [x - a, y - b],
        [u - a, v - b],
        [u + a, v + b],
        [x + a, y + b],
      ],
      color,
      d,
    );
  }
}
function figures(o, lod, cent) {
  const y = 7.2,
    half = 0.89,
    h = 4.06,
    n = [5, 7, 12, 16][lod];
  flat(o, 'rhythm', west, contour(cent, y - 0.11, half + 0.17, h + 0.22, n), c.arch, 0.16);
  flat(o, 'painted', west, contour(cent, y, half, h, n), c.yellow, 0.169);
  for (const direction of [-1, 1]) {
    const u = cent + direction * 0.36;
    const hem = y + 0.18,
      shirt = y + 2.08;
    const robe = direction > 0 ? c.burntOrange : c.olive;
    flat(
      o,
      'painted',
      west,
      [
        [u - 0.27, hem],
        [u + 0.3, hem],
        [u + 0.22, shirt],
        [u - 0.23, shirt],
      ],
      robe,
      0.176,
    );
    flat(
      o,
      'painted',
      west,
      [
        [u - 0.22, y + 0.88],
        [u + 0.28, y + 1.48],
        [u + 0.15, y + 2.36],
        [u - 0.27, y + 1.78],
      ],
      direction > 0 ? c.darkRed : c.burntOrange,
      0.178,
    );
    flat(o, 'painted', west, ellipse(u, y + 2.65, 0.23, 0.27, lod ? 10 : 5), c.halo, 0.181);
    flat(o, 'painted', west, ellipse(u, y + 2.63, 0.126, 0.17, lod ? 10 : 5), c.skin, 0.183);
    if (lod > 1) {
      trimPath(
        o,
        'painted',
        west,
        [
          [u - 0.13, y + 1.97],
          [u + 0.17, y + 1.54],
          [u - 0.07, y + 0.73],
        ],
        0.025,
        c.halo,
        0.183,
      );
      flat(o, 'painted', west, rectangle(u + 0.06, y + 1.54, 0.103, 0.26), c.warm, 0.185);
    }
  }
  if (lod) panel(o, 'rhythm', west, cent - 0.19, cent + 0.19, y - 0.18, y - 0.065, 0.185, c.ivory);
}
function westGable(o, lod) {
  const shift = facadeZ,
    half = 3.84,
    y = 10.31,
    top = 13.39;
  const p = [shift - half, y],
    q = [shift, top],
    r = [shift + half, y];
  flat(o, 'plaster', west, [p, r, q], c.wall, 0.126);
  trimPath(o, 'rhythm', west, [p, q, r], 0.17, c.ivory, 0.148);
  trimPath(
    o,
    'copper',
    west,
    [
      [p[0] - 0.08, p[1] + 0.17],
      [q[0], q[1] + 0.17],
      [r[0] + 0.08, r[1] + 0.17],
    ],
    0.055,
    c.oxblood,
    0.181,
  );
  const eaves = [west.p(p[0], p[1] + 0.15, 0.22), west.p(r[0], r[1] + 0.15, 0.22)],
    peak = west.p(q[0], q[1] + 0.15, 0.22);
  const tail = [facadeX + 4.15, y + 0.85, shift];
  face(o, 'copper', [eaves[0], tail, peak], up, c.redCap);
  face(o, 'copper', [peak, tail, eaves[1]], up, c.oxblood);
  const [n, s] = [-2.55, 2.55].map((d) => shift + d);
  for (const u of [n, s]) {
    const base = 7.18,
      half = 0.39,
      h = 3.72;
    flat(
      o,
      'rhythm',
      west,
      contour(u, base - 0.1, half + 0.16, h + 0.2, lod > 1 ? 12 : 6),
      c.arch,
      0.149,
    );
    flat(o, 'pane', west, contour(u, base, half, h, lod > 1 ? 12 : 6), c.dark, 0.156);
  }
  figures(o, lod, shift);
  if (lod > 0) {
    const gableEdge = [
      [p[0] + 0.27, p[1] - 0.98],
      [q[0], q[1] - 0.37],
      [r[0] - 0.27, r[1] - 0.98],
    ];
    trimPath(o, 'painted', west, gableEdge, 0.09, c.darkRed, 0.158);
    trimPath(
      o,
      'painted',
      west,
      [
        [p[0] + 0.2, p[1] - 0.46],
        [q[0], q[1] - 0.21],
        [r[0] - 0.2, r[1] - 0.46],
      ],
      0.045,
      c.olive,
      0.162,
    );
  }
  const cx = facadeX - 0.13,
    yc = top + 0.2;
  finial(o, [cx, shift], yc, 0.78, c.halo, lod, true);
}
function clipX(polygon, x, sense) {
  const pts = [];
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i],
      q = polygon[(i + 1) % polygon.length];
    const a = (p[0] - x) * sense,
      b = (q[0] - x) * sense;
    if (a >= 0) pts.push(p);
    if (a * b < 0) pts.push([x, mix(p[1], q[1], (x - p[0]) / (q[0] - p[0]))]);
  }
  return pts;
}
function roof(o) {
  const shell = outline.map(([x, z], i) => [
    i < 2 ? facadeX + 0.23 : x + Math.sign(x) * 0.27,
    z + Math.sign(z) * 0.28,
  ]);
  for (const [low, high, peak, rise] of [
    [-100, -2.45, [-8, facadeZ], 1.96],
    [-2.45, 7.65, [3.0, 0.23], 2.7],
    [7.65, 100, [9.16, 0.7], 2.04],
  ]) {
    const wing = clipX(clipX(shell, low, 1), high, -1);
    for (let i = 0; i < wing.length; i++) {
      const p = wing[i],
        q = wing[(i + 1) % wing.length];
      face(
        o,
        'copper',
        [
          [p[0], wallEaves + 0.27, p[1]],
          [q[0], wallEaves + 0.27, q[1]],
          [peak[0], wallEaves + rise, peak[1]],
        ],
        up,
        i % 3 === 1 ? c.oxblood : c.redCap,
      );
    }
  }
  for (let i = 0; i < shell.length; i++) {
    const a = shell[i],
      b = shell[(i + 1) % shell.length],
      w = edge(a, b, sign);
    panel(o, 'copper', w, 0, w.length, wallEaves - 0.035, wallEaves + 0.29, 0, c.shadow);
    if (i === 0) continue;
    const p = outline[i],
      q = outline[(i + 1) % outline.length];
    face(
      o,
      'rhythm',
      [
        [a[0], wallEaves - 0.028, a[1]],
        [b[0], wallEaves - 0.028, b[1]],
        [q[0], wallEaves - 0.028, q[1]],
        [p[0], wallEaves - 0.028, p[1]],
      ],
      [0, -1, 0],
      c.gray,
    );
  }
}
function regular(center, r, n, angle = 0) {
  return Array.from({ length: n }, (_, i) => [
    center[0] + r * Math.cos(angle + (2 * Math.PI * i) / n),
    center[1] + r * Math.sin(angle + (2 * Math.PI * i) / n),
  ]);
}
function drum(o, center, bottom, top, r, lod, major) {
  const n = 8,
    ringPts = regular(center, r, n, Math.PI / 8),
    y = bottom + 0.56,
    k = top - y;
  const polySign = areaSign(ringPts);
  for (let i = 0; i < n; i++) {
    const w = edge(ringPts[i], ringPts[(i + 1) % n], polySign),
      mid = w.length / 2;
    const actualWindow = i % 2 === 0 || lod > 0;
    const half = w.length * (major ? 0.235 : 0.229),
      start = y + k * 0.105,
      height = k * 0.69,
      np = lod > 1 ? 8 : 3;
    const holes = actualWindow && lod ? [contour(mid, start, half, height, np)] : [];
    triangulated(
      o,
      'plaster',
      w,
      rectangle(mid, bottom, mid, top - bottom),
      holes,
      i % 3 === 1 ? c.wall : c.ivory,
    );
    if (lod) panel(o, 'rhythm', w, 0, w.length, bottom, bottom + 0.19, 0.069, c.arch);
    if (lod) panel(o, 'rhythm', w, 0, w.length, top - 0.29, top - 0.04, 0.066, c.ivory);
    if (actualWindow && lod)
      surround(o, 'pane', w, mid, start, half, height, np, major ? 0.137 : 0.104, c.dark, lod > 2);
    if (actualWindow && !lod)
      flat(o, 'pane', w, contour(mid, start, half, height, 3), c.dark, 0.022);
  }
}
function dome(o, center, eave, r, height, lod) {
  const n = [8, 12, 16, 20][lod],
    angle = Math.PI / n;
  const sections =
    lod === 0
      ? [
          [0, 1.025],
          [0.25, 1.01],
          [0.74, 0.71],
          [1, 0.11],
        ]
      : lod === 1
        ? [
            [0, 1],
            [0.13, 1.07],
            [0.29, 0.98],
            [0.69, 0.8],
            [0.93, 0.43],
            [1.0, 0.11],
          ]
        : [
            [0, 1],
            [0.078, 1.046],
            [0.21, 1.011],
            [0.44, 0.912],
            [0.67, 0.78],
            [0.84, 0.61],
            [0.96, 0.35],
            [1, 0.11],
          ];
  const levels = sections.map(([h, f]) => [eave + h * height, r * f]);
  for (let k = 0; k < levels.length - 1; k++) {
    const [y, rad] = levels[k],
      [top, upper] = levels[k + 1];
    const base = regular(center, rad, n, angle),
      high = regular(center, upper, n, angle);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        normal = [
          base[i][0] + base[j][0] - 2 * center[0],
          height * 0.52,
          base[i][1] + base[j][1] - 2 * center[1],
        ];
      const pos = (a, h) => [a[0], h, a[1]];
      face(
        o,
        'copper',
        [pos(base[i], y), pos(base[j], y), pos(high[j], top), pos(high[i], top)],
        normal,
        i % 4 === 0 ? c.red : i % 4 === 2 ? c.redShade : c.oxblood,
      );
      if (lod > 1 && i % (lod === 2 ? 2 : 1) === 0) {
        const z0 = y + 0.005,
          z1 = top + 0.005;
        const ribbon = (p, k) => [mix(p[0], k[0], 0.026), mix(p[1], k[1], 0.026)];
        const ba = ribbon(base[i], base[j]),
          hi = ribbon(high[i], high[j]);
        face(
          o,
          'copper',
          [pos(base[i], z0), pos(ba, z0), pos(hi, z1), pos(high[i], z1)],
          normal,
          c.seam,
        );
      }
    }
  }
  for (const [j, target, color] of [
    [0, [0, -1, 0], c.shadow],
    [levels.length - 1, up, c.oxblood],
  ]) {
    const [y, rad] = levels[j],
      profile = regular(center, rad, n, angle);
    for (let i = 0; i < n; i++) {
      const a = profile[i],
        b = profile[(i + 1) % n];
      face(
        o,
        'copper',
        [
          [center[0], y, center[1]],
          [a[0], y, a[1]],
          [b[0], y, b[1]],
        ],
        target,
        color,
      );
    }
  }
  if (lod)
    ring(
      o,
      'painted',
      center,
      [
        [eave + height - 0.09, r * 0.13],
        [eave + height + 0.07, r * 0.13],
        [eave + height + 0.2, r * 0.06],
      ],
      n,
      c.black,
    );
}
function finial(o, pos, y, scale, color, lod, front = false) {
  const seg = lod > 1 ? 12 : 8;
  if (!front && lod)
    ring(
      o,
      'painted',
      pos,
      [
        [y, 0.19 * scale],
        [y + 0.18 * scale, 0.195 * scale],
        [y + 0.34 * scale, 0.115 * scale],
        [y + 0.5 * scale, 0.138 * scale],
        [y + 0.61 * scale, 0.054 * scale],
      ],
      seg,
      c.black,
    );
  const base = y + (front ? 0.02 : lod ? 0.52 * scale : -0.21),
    width = 0.077 * scale;
  box(o, 'painted', pos, base, width, width, 0.92 * scale, color);
  box(o, 'painted', pos, base + 0.55 * scale, width, 0.67 * scale, width, color);
  if (lod > 0) {
    const cross = {
      normal: [-1, 0, 0],
      p: (z, h, d = 0) => [pos[0] - 0.045 * scale - d, h, pos[1] + z],
    };
    for (const [z, h] of [
      [-0.3, 0.59],
      [0.3, 0.59],
      [0, 0.87],
    ]) {
      const r = 0.077 * scale,
        cy = base + h * scale;
      flat(o, 'painted', cross, ellipse(z * scale, cy, r, r, 8), color, 0.008);
    }
  }
}
function towers(o, lod) {
  for (const center of westDrums) {
    box(o, 'plaster', center, 9.93, 3.78, 3.66, 4.4, c.wall);
    if (lod) box(o, 'rhythm', center, 12.18, 3.97, 3.84, 0.16, c.ivory);
    box(o, 'rhythm', center, 14.14, 3.98, 3.86, 0.25, c.ivory);
    if (lod) {
      const w = { normal: [-1, 0, 0], p: (z, y, d = 0) => [center[0] - 1.9 - d, y, center[1] + z] };
      flat(o, 'pane', w, contour(0, 12.69, 0.11, 0.67, 6), c.dark, 0.024);
    }
    drum(o, center, 14.32, 17.1, 1.63, lod, false);
    dome(o, center, 17.08, 1.92, 2.01, lod);
    finial(o, center, 19.28, 0.88, c.black, lod);
  }
  ring(
    o,
    'rhythm',
    mainDrum,
    lod
      ? [
          [10.62, 3.26],
          [12.79, 3.22],
          [13.41, 3.11],
          [13.66, 3.18],
          [13.87, 3.05],
        ]
      : [
          [10.62, 3.26],
          [13.87, 3.05],
        ],
    8,
    c.ivory,
  );
  drum(o, mainDrum, 13.84, 17.73, 3.045, lod, true);
  dome(o, mainDrum, 17.71, 3.28, 3.03, lod);
  finial(o, mainDrum, 20.92, 1.03, c.black, lod);
}
function portal(o, lod) {
  const { frontX, insideX, centerZ, halfWidth, stairToeX, stairsHalfWidth, capEave, capRise } =
    portico;
  const porchN = [6, 8, 16, 24][lod],
    steps = lod ? 6 : 2,
    lip = frontX - 0.3;
  for (let i = 0; i < steps; i++) {
    const x = mix(stairToeX, lip, i / steps),
      tr = mix(stairToeX, lip, (i + 1) / steps);
    const w = stairsHalfWidth - 0.078 * i,
      top = mix(stairToeY, entryY, (i + 0.86) / steps);
    block(o, 'granite', x, baseElevation, centerZ - w, tr - x, top - baseElevation, w * 2, c.gray);
  }
  block(
    o,
    'granite',
    lip,
    baseElevation,
    centerZ - halfWidth - 0.42,
    insideX - lip,
    entryY - baseElevation,
    2 * (halfWidth + 0.42),
    c.blue,
  );
  for (const x of [frontX + 0.17, insideX - 0.26])
    for (const z of [centerZ - halfWidth + 0.45, centerZ + halfWidth - 0.45]) {
      const pos = [x, z],
        y = entryY;
      if (!lod) {
        box(o, 'granite', pos, y, 0.5, 0.5, capEave - 0.3 - y, c.column);
        continue;
      }
      box(o, 'granite', pos, y, 0.62, 0.62, 0.33, c.gray);
      ring(
        o,
        'granite',
        pos,
        [
          [y + 0.33, 0.258],
          [y + 0.48, 0.273],
          [capEave - 0.68, 0.218],
          [capEave - 0.51, 0.295],
          [capEave - 0.37, 0.295],
          [capEave - 0.3, 0.325],
        ],
        porchN,
        c.column,
      );
    }
  const mx = (frontX + insideX) / 2,
    dx = (insideX - frontX) / 2;
  box(
    o,
    'rhythm',
    [mx, centerZ],
    capEave - 0.34,
    2 * dx + 0.29,
    halfWidth * 2 + 0.24,
    0.34,
    c.column,
  );
  const half = halfWidth + 0.12;
  const path = lod
    ? [
        capEave,
        capEave + 0.21,
        capEave + capRise * 0.48,
        capEave + capRise * 0.82,
        capEave + capRise,
      ]
    : [capEave, capEave + capRise * 0.7, capEave + capRise];
  const coeff = lod ? [1, 0.995, 0.86, 0.57, 0.022] : [1, 0.72, 0.022];
  const deck = (a, j) => [
    mx + Math.cos(a) * (dx + 0.16) * coeff[j],
    path[j],
    centerZ + Math.sin(a) * half * coeff[j],
  ];
  for (let j = 0; j < path.length - 1; j++)
    for (let i = 0; i < porchN; i++) {
      const a = (i * 2 * Math.PI) / porchN,
        b = ((i + 1) * 2 * Math.PI) / porchN;
      face(
        o,
        'copper',
        [deck(a, j), deck(b, j), deck(b, j + 1), deck(a, j + 1)],
        [Math.cos(a), 1, Math.sin(a)],
        i % 4 === 1 ? c.red : c.oxblood,
      );
    }
  panel(o, 'rhythm', west, centerZ - 1.13, centerZ + 1.13, entryY, entryY + 2.77, 0.093, c.jamb);
  panel(
    o,
    'door',
    west,
    centerZ - 0.98,
    centerZ + 0.98,
    entryY + 0.014,
    entryY + 2.57,
    0.108,
    c.wood,
  );
  if (lod > 0) {
    panel(
      o,
      'door',
      west,
      centerZ - 0.034,
      centerZ + 0.034,
      entryY + 0.04,
      entryY + 2.56,
      0.126,
      c.woodDark,
    );
    for (const u of [centerZ - 0.51, centerZ + 0.51])
      for (const y of [entryY + 0.57, entryY + 1.43, entryY + 2.08]) {
        const diamond = [
          [u - 0.29, y],
          [u, y - 0.287],
          [u + 0.29, y],
          [u, y + 0.287],
        ];
        flat(o, 'door', west, diamond, c.woodDark, 0.125);
        flat(
          o,
          'door',
          west,
          diamond.map(([x, n]) => [mix(u, x, 0.82), mix(y, n, 0.82)]),
          c.woodLite,
          0.13,
        );
      }
    panel(
      o,
      'rhythm',
      west,
      centerZ - 0.85,
      centerZ + 0.85,
      entryY + 2.95,
      entryY + 3.22,
      0.136,
      c.gray,
    );
  }
}
function build(o, lod) {
  body(o, lod);
  roof(o);
  westGable(o, lod);
  towers(o, lod);
  portal(o, lod);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
