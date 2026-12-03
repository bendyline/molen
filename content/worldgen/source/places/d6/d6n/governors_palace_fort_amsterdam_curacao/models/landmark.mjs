import { readFileSync } from 'node:fs';
import {
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.88),
  trim: surface('trim', 'plaster_tadelakt', 0.83),
  slate: surface('roof', 'slate', 0.86),
  timber: surface('door', 'wood_plain', 0.87),
  fabric: surface('trim', 'fabric_canvas', 0.89),
  stone: surface('foundation', 'stone_limestone_raw', 0.91),
  paintedMetal: surface('trim', 'metal_painted', 0.76, 0.23),
};
const C = palette({
  gold: 'efa923',
  sun: 'f4b431',
  shaded: 'd29228',
  ivory: 'f5f1de',
  molding: 'e1dbcb',
  slate: '5e5b53',
  slateShade: '474747',
  green: '386451',
  deepGreen: '2e4940',
  awning: '237959',
  trimGreen: '468868',
  glass: '333e3b',
  stone: 'a69f8c',
  darkStone: '817967',
  iron: '5a4d40',
  oak: '735241',
  rust: '815744',
  flagBlue: '265493',
  flagRed: '9e4541',
  flagGold: 'ecc942',
});
const rim = site.outline,
  base = site.foundationY,
  Y = site.passage.floorDatum;
const frontFloor = Y + 3.68,
  eaves = Y + 7.95,
  pedimentTop = eaves + 2.62;
const portalWidth = site.passage.halfWidth;
const down = [0, -1, 0];
const [[ax, az], [bx, bz]] = site.passage.axis;
const axis = (z) => mix(ax, bx, (z - az) / (bz - az));
const wallAt = (i) => edge(rim[i], rim[(i + 1) % rim.length]);

function shape(out, slot, w, points, d, color) {
  const triangles = earcut(points.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((k) => w.p(...points[k], d)),
      w.normal,
      color,
    );
  }
}
function band(out, slot, w, a, b, width, d, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  const x = (-dy * width) / (2 * length),
    y = (dx * width) / (2 * length);
  face(
    out,
    slot,
    [
      w.p(a[0] + x, a[1] + y, d),
      w.p(a[0] - x, a[1] - y, d),
      w.p(b[0] - x, b[1] - y, d),
      w.p(b[0] + x, b[1] + y, d),
    ],
    w.normal,
    color,
  );
}
function cornice(out, w, low, high, levels, lod) {
  for (const y of levels) {
    panel(out, 'trim', w, low, high, y - 0.1, y + 0.11, 0.056, C.ivory);
    if (lod > 1) panel(out, 'trim', w, low, high, y + 0.01, y + 0.07, 0.094, C.molding);
  }
}
function arc(x, width, spring, rise, sides) {
  return Array.from({ length: sides + 1 }, (_, i) => {
    const a = (Math.PI * i) / sides;
    return [x - width * Math.cos(a), spring + rise * Math.sin(a)];
  });
}
function gateway(out, lod, i) {
  const w = wallAt(i),
    [a, b] = [rim[i], rim[(i + 1) % rim.length]],
    z = (a[1] + b[1]) * 0.5,
    u = ((axis(z) - a[0]) / (b[0] - a[0])) * w.length;
  const spring = Y + (i === 3 ? 1.88 : 2.33),
    rise = i === 3 ? 2.08 : 1.43;
  const arch = arc(u, portalWidth, spring, rise, [5, 8, 12, 15][lod]);
  const left = u - portalWidth,
    right = u + portalWidth;
  panel(out, 'wall', w, 0, left, base, eaves, 0, C.gold);
  panel(out, 'wall', w, right, w.length, base, eaves, 0, C.gold);
  for (let j = 0; j < arch.length - 1; j++) {
    const [a, b] = [arch[j], arch[j + 1]];
    face(out, 'wall', [w.p(...a), w.p(...b), w.p(b[0], eaves), w.p(a[0], eaves)], w.normal, C.gold);
    band(out, 'trim', w, a, b, i === 3 ? 0.25 : 0.218, 0.078, C.ivory);
    if (lod >= 2) {
      const x = (a[0] + b[0]) * 0.5,
        y = (a[1] + b[1]) * 0.5;
      band(out, 'stone', w, [x, y - 0.13], [x, y + 0.17], 0.037, 0.082, C.molding);
    }
  }
  for (const x of [left, right]) {
    panel(out, 'trim', w, x - 0.125, x + 0.125, base, spring + 0.01, 0.081, C.ivory);
    panel(out, 'stone', w, x - 0.2, x + 0.2, Y - 0.48, Y + 0.31, 0.1, C.stone);
  }
  return { w, arch, spring, left, right };
}
function passage(out, lod) {
  const a = gateway(out, lod, 3),
    b = gateway(out, lod, 9);
  const row = (p, i) => p.w.p(...p.arch[i]);
  const count = a.arch.length;
  for (let i = 0; i < count - 1; i++) {
    const A = row(a, i),
      B = row(a, i + 1),
      C0 = row(b, count - 1 - i),
      D = row(b, count - 2 - i);
    face(out, 'stone', [A, B, D], down, C.darkStone);
    face(out, 'stone', [A, D, C0], down, C.darkStone);
  }
  for (const i of [0, count - 1]) {
    const A = row(a, i),
      B = row(b, count - 1 - i),
      x = i === 0 ? 1 : -1;
    face(out, 'wall', [A, [A[0], base, A[2]], [B[0], base, B[2]], B], [x, 0, 0], C.shaded);
  }
}
function windows(out, w, u, v, low, high, lod, { arched = true, d = 0.032, shutters = true } = {}) {
  const x = (u + v) * 0.5,
    half = (v - u) * 0.5;
  if (lod === 0 || !arched) {
    panel(out, 'trim', w, u - 0.095, v + 0.095, low - 0.11, high + 0.1, d, C.ivory);
    panel(out, 'timber', w, u, v, low, high, d + 0.022, C.deepGreen);
  } else {
    const ring = arc(x, half + 0.105, high - 0.44, 0.53, lod >= 2 ? 8 : 5);
    const glass = arc(x, half, high - 0.44, 0.44, lod >= 2 ? 8 : 5);
    shape(out, 'trim', w, [[u - 0.105, low - 0.1], ...ring, [v + 0.105, low - 0.1]], d, C.ivory);
    shape(out, 'timber', w, [[u, low], ...glass, [v, low]], d + 0.015, C.deepGreen);
  }
  if (shutters && lod > 0) {
    for (const side of [-1, 1]) {
      const mid = x + side * half * 0.47;
      panel(
        out,
        'timber',
        w,
        mid - half * 0.39,
        mid + half * 0.39,
        low + 0.084,
        high - (arched ? 0.5 : 0.11),
        d + 0.027,
        C.green,
      );
      if (lod >= 2)
        for (const t of [0.19, 0.35, 0.51, 0.67, 0.83]) {
          const y = mix(low + 0.08, high - (arched ? 0.5 : 0.11), t);
          panel(
            out,
            'timber',
            w,
            mid - half * 0.34,
            mid + half * 0.34,
            y,
            y + 0.023,
            d + 0.033,
            C.deepGreen,
          );
        }
    }
    panel(
      out,
      'trim',
      w,
      x - 0.02,
      x + 0.02,
      low,
      high - (arched ? 0.42 : 0),
      d + 0.038,
      C.molding,
    );
  }
}
function awning(out, w, x, half, y, lod) {
  const sides = [3, 5, 7, 11][lod],
    points = [];
  for (let j = 0; j <= sides; j++) {
    const t = j / sides,
      a = Math.PI * t;
    points.push([x - half * Math.cos(a), y + 0.47 * Math.sin(a)]);
  }
  for (let j = 0; j < points.length - 1; j++) {
    const [a, b] = [points[j], points[j + 1]],
      u = w.p(a[0], a[1] + 0.14, 0.033),
      v = w.p(b[0], b[1] + 0.14, 0.033),
      p = w.p(a[0], a[1] - 0.42, 1.03),
      q = w.p(b[0], b[1] - 0.42, 1.03);
    face(out, 'fabric', [u, v, q, p], up, j % 2 ? C.awning : C.green);
    if (lod > 1)
      face(
        out,
        'fabric',
        [p, q, w.p(b[0], b[1] - 0.49, 1.03), w.p(a[0], a[1] - 0.49, 1.03)],
        w.normal,
        C.trimGreen,
      );
  }
}
function rows(out, w, n, lod, { balcony = false, canopies = [], margin = 0.52, skipNear } = {}) {
  const bay = (w.length - 2 * margin) / n;
  for (let i = 0; i < n; i++) {
    const x = margin + (i + 0.5) * bay,
      half = Math.min(0.79, bay * 0.29);
    if (skipNear !== undefined && Math.abs(x - skipNear) < 4.22) continue;
    windows(out, w, x - half, x + half, frontFloor + 0.43, eaves - 0.78, lod);
    if (canopies.includes(i)) awning(out, w, x, half + 0.2, eaves - 0.82, lod);
    if (lod > 0) {
      const s = margin + i * bay;
      panel(out, 'trim', w, s - 0.08, s + 0.08, frontFloor + 0.13, eaves - 0.29, 0.054, C.ivory);
      panel(
        out,
        'trim',
        w,
        x - half - 0.16,
        x + half + 0.16,
        frontFloor + 0.11,
        frontFloor + 0.29,
        0.073,
        C.ivory,
      );
    }
  }
  if (balcony) cornice(out, w, 0.1, w.length - 0.1, [frontFloor + 0.29, eaves - 0.18], lod);
}

function hip(out, x0, x1, z0, z1, base, peak, lod) {
  const h = (z1 - z0) * 0.35,
    m = (z0 + z1) * 0.5;
  const a = [x0, base, z0],
    b = [x1, base, z0],
    c = [x1, base, z1],
    d = [x0, base, z1],
    r = [x0 + h, peak, m],
    s = [x1 - h, peak, m];
  face(out, 'slate', [a, b, s, r], up, C.slate);
  face(out, 'slate', [d, r, s, c], up, C.slateShade);
  face(out, 'slate', [a, r, d], up, C.slate);
  face(out, 'slate', [b, c, s], up, C.slateShade);
  if (lod > 0)
    block(out, 'slate', r[0], peak - 0.03, m - 0.075, s[0] - r[0], 0.11, 0.15, C.slateShade);
}
function dormer(out, x, z, riseOnRear, lod) {
  const y = eaves + 0.38,
    w = 1.76;
  const wall = riseOnRear
    ? edge([x + w / 2, z], [x - w / 2, z])
    : edge([x - w / 2, z], [x + w / 2, z]);
  const lip = [
    [0, y],
    [w, y],
    [w, y + 1.47],
    [w * 0.5, y + 2.07],
    [0, y + 1.47],
  ];
  shape(out, 'wall', wall, lip, 0, C.sun);
  for (const [a, b] of [
    [lip[4], lip[3]],
    [lip[3], lip[2]],
    [lip[0], lip[4]],
    [lip[1], lip[2]],
  ])
    band(out, 'trim', wall, a, b, 0.106, 0.065, C.ivory);
  windows(out, wall, 0.34, 1.42, y + 0.17, y + 1.39, lod, { arched: false });
  // Let the cheeks and gable roof run into the host roof instead of stopping above its slope.
  const t = riseOnRear ? 7.135 : 0.775;
  const backPeak = eaves + (riseOnRear ? 1.78 : 1.87);
  const backEave = backPeak - 0.59;
  face(
    out,
    'slate',
    [
      [x - w * 0.55, y + 1.53, z],
      [x, y + 2.12, z],
      [x, backPeak, t],
      [x - w * 0.55, backEave, t],
    ],
    up,
    C.slate,
  );
  face(
    out,
    'slate',
    [
      [x, y + 2.12, z],
      [x + w * 0.55, y + 1.53, z],
      [x + w * 0.55, backEave, t],
      [x, backPeak, t],
    ],
    up,
    C.slateShade,
  );
  for (const dir of [-1, 1])
    face(
      out,
      'wall',
      [
        [x + dir * w * 0.5, y - 0.11, z],
        [x + dir * w * 0.5, y + 1.47, z],
        [x + dir * w * 0.5, backEave - 0.06, t],
        [x + dir * w * 0.5, y - 0.11, t],
      ],
      [dir, 0, 0],
      C.shaded,
    );
}
function roof(out, lod) {
  cap(out, 'stone', rim, eaves - 0.02, C.darkStone);
  hip(out, -17.34, 31.14, -5.44, 3.75, eaves - 0.016, eaves + 2.53, lod);
  hip(out, -23.44, 21.94, 2.12, 12.15, eaves, eaves + 2.78, lod);
  hip(out, -26.99, -16.2, -2.98, 4.53, eaves - 0.05, eaves + 2.01, lod);
  const port = wallAt(3),
    w = port.length,
    a = 0.096,
    b = w - 0.096,
    x = w * 0.5;
  const skirt = [
    [a, eaves - 0.205],
    [b, eaves - 0.205],
    [b, eaves + 0.115],
    [x, pedimentTop],
    [a, eaves + 0.115],
  ];
  shape(out, 'wall', port, skirt, 0.045, C.sun);
  shape(out, 'wall', port, skirt, -0.23, C.gold);
  for (const [u, v] of [
    [skirt[4], skirt[3]],
    [skirt[3], skirt[2]],
    [skirt[0], skirt[1]],
  ]) {
    band(out, 'trim', port, u, v, 0.26, 0.14, C.ivory);
    if (lod >= 2)
      band(out, 'trim', port, [u[0], u[1] - 0.15], [v[0], v[1] - 0.15], 0.09, 0.1, C.molding);
  }
  const [xa, , za] = port.p(a, eaves),
    [xb, , zb] = port.p(b, eaves),
    [xx, , zz] = port.p(x, pedimentTop);
  face(
    out,
    'slate',
    [
      [xa, eaves + 0.13, za],
      [xx, pedimentTop, zz],
      [xx, pedimentTop, -3.12],
      [xa, eaves + 0.13, -3.12],
    ],
    up,
    C.slate,
  );
  face(
    out,
    'slate',
    [
      [xx, pedimentTop, zz],
      [xb, eaves + 0.13, zb],
      [xb, eaves + 0.13, -3.12],
      [xx, pedimentTop, -3.12],
    ],
    up,
    C.slateShade,
  );
  const crest = arc(x, 0.48, eaves + 0.98, 0.5, lod > 0 ? 8 : 4);
  shape(
    out,
    'trim',
    port,
    [[x - 0.48, eaves + 0.79], ...crest, [x + 0.48, eaves + 0.79], [x, eaves + 0.51]],
    0.069,
    C.ivory,
  );
  for (const x of [-15.9, -7.1, 1.8, 10.7, 19.5]) dormer(out, x, 11.24, true, lod);
  dormer(out, -21.72, -2.55, false, lod);
}
function stairRail(out, x, z, y, nextX, nextY, lod) {
  const rail = edge([x, z], [nextX, z]);
  band(out, 'timber', rail, [0, y + 0.85], [rail.length, nextY + 0.85], 0.065, 0, C.oak);
  const n = [3, 6, 11, 15][lod];
  for (let i = 0; i <= n; i++) {
    const v = i / n,
      p = mix(x, nextX, v),
      h = mix(y, nextY, v);
    if (lod === 0)
      face(
        out,
        'timber',
        [
          [p - 0.035, h, z],
          [p + 0.035, h, z],
          [p + 0.035, h + 0.85, z],
          [p - 0.035, h + 0.85, z],
        ],
        [0, 0, 1],
        C.oak,
      );
    else block(out, 'timber', p - 0.035, h, z - 0.035, 0.07, 0.87, 0.07, C.oak);
  }
}
function stairs(out, lod) {
  const top = frontFloor + 0.38;
  for (const stair of site.stairs) {
    const [[x0, z0], [x1, z1]] = stair.bounds,
      n = [5, 10, 16, 21][lod];
    const [from, to] = stair.direction > 0 ? [x0, x1] : [x1, x0];
    const y0 = stair.footGrade + 0.07;
    for (let i = 0; i < n; i++) {
      const a = mix(from, to, i / n),
        b = mix(from, to, (i + 1) / n),
        high = mix(y0, top, (i + 1) / n),
        low = mix(y0, top, i / n);
      block(
        out,
        'stone',
        Math.min(a, b),
        low - 0.12,
        z0,
        Math.abs(a - b),
        high - low + 0.12,
        z1 - z0,
        C.stone,
      );
      face(
        out,
        'wall',
        [
          [a, base, z1],
          [b, base, z1],
          [b, high - 0.07, z1],
          [a, high - 0.07, z1],
        ],
        [0, 0, 1],
        C.gold,
      );
    }
    stairRail(
      out,
      from + 0.08 * stair.direction,
      z1 - 0.14,
      y0,
      to - 0.08 * stair.direction,
      top,
      lod,
    );
  }
  const x = axis(12.2);
  block(out, 'stone', x - 3.29, top - 0.21, 11.91, 6.58, 0.21, 2.72, C.stone);
  stairRail(out, x - 3.22, 14.49, top, x + 3.22, top, lod);
}
function flag(out, lod) {
  const x = 7.25,
    z = -5.73,
    s = eaves + 2.07;
  block(out, 'paintedMetal', x - 0.032, s, z - 0.032, 0.064, 3.39, 0.064, C.iron);
  const shape =
    lod >= 1
      ? [
          [0, 0],
          [0.32, 0.064],
          [0.68, -0.053],
          [1, 0.09],
        ]
      : [
          [0, 0],
          [1, 0.03],
        ];
  const depth = (u) => {
    const i = Math.min(
      shape.findIndex(([x]) => x >= u),
      shape.length - 1,
    );
    if (i <= 0) return shape[0][1];
    const [[a, d], [b, e]] = shape.slice(i - 1, i + 1);
    return mix(d, e, (u - a) / (b - a));
  };
  const panel = (points, color, lift = 0.001) => {
    const triangles = earcut(points.flat());
    for (const sign of [-1, 1])
      for (let i = 0; i < triangles.length; i += 3) {
        const vertices = triangles.slice(i, i + 3).map((k) => {
          const [u, v] = points[k];
          return [x + u * 1.29, s + 3.12 - v * 0.86, z + depth(u) + sign * lift];
        });
        face(out, 'fabric', vertices, [0, 0, sign], color);
      }
  };
  const bounds = [0, 1 / 12, 2 / 12, 3 / 12, 9 / 12, 10 / 12, 11 / 12, 1];
  const rows = [C.flagRed, C.ivory, C.flagBlue, C.ivory, C.flagRed, C.ivory, C.flagBlue];
  for (let j = 0; j < shape.length - 1; j++) {
    const a = shape[j][0],
      b = shape[j + 1][0];
    for (const [i, color] of rows.entries())
      panel(
        [
          [a, bounds[i]],
          [b, bounds[i]],
          [b, bounds[i + 1]],
          [a, bounds[i + 1]],
        ],
        color,
      );
  }
  const radius = 5 / 24;
  const stripe = (a, b, color, steps) => {
    const pts = [];
    for (let j = 0; j <= steps; j++) {
      const v = mix(a, b, j / steps),
        u = (Math.sqrt(Math.max(0, radius * radius - (v - 0.5) * (v - 0.5))) * 2) / 3;
      pts.push([0.5 - u, v]);
      if (u > 1e-7) pts.push([0.5 + u, v]);
    }
    panel(
      [...pts.filter((p) => p[0] <= 0.5), ...pts.filter((p) => p[0] > 0.5).reverse()],
      color,
      0.005,
    );
  };
  const medial = 0.5 - radius;
  stripe(medial, medial + radius * 1.25, C.flagBlue, lod > 0 ? 5 : 3);
  stripe(medial + radius * 1.25, medial + radius * 1.5, C.flagGold, 2);
  stripe(medial + radius * 1.5, 0.5 + radius, C.flagBlue, 3);
  if (lod >= 2)
    for (const [u, v, r] of [
      [0.445, 0.385, 0.025],
      [0.492, 0.444, 0.039],
    ]) {
      const points = Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * i) / 5,
          radius = i % 2 ? r * 0.43 : r;
        return [u + (Math.sin(a) * radius * 2) / 3, v - Math.cos(a) * radius];
      });
      panel(points, C.ivory, 0.008);
    }
}
function build(out, lod) {
  for (let i = 0; i < rim.length; i++) {
    const w = wallAt(i);
    if (i !== 3 && i !== 9) panel(out, 'wall', w, 0, w.length, base, eaves, 0, C.gold);
    if (w.length > 4.5 && i !== 3)
      cornice(out, w, 0, w.length, [frontFloor + 0.31, eaves - 0.18], lod);
  }
  passage(out, lod);
  for (const [i, n, canopies] of [
    [1, 5, [0, 1]],
    [3, 3, [0, 1, 2]],
    [5, 5, [3, 4]],
    [7, 2, []],
    [9, 13, [1, 2, 3, 9, 10, 11]],
    [10, 2, []],
    [12, 2, [0, 1]],
  ]) {
    const w = wallAt(i);
    if (i === 9) {
      const [a, b] = rim.slice(9, 11),
        u = ((axis(12.2) - a[0]) / (b[0] - a[0])) * w.length;
      rows(out, w, n, lod, { canopies, skipNear: u });
      for (const x of [u - 1.81, u, u + 1.81])
        windows(out, w, x - 0.7, x + 0.7, frontFloor + 0.23, eaves - 1.02, lod, { d: 0.096 });
      for (const x of [u - 10.95, u - 7.11, u + 7.11, u + 10.95]) {
        if (x > 1.1 && x < w.length - 1.1)
          windows(out, w, x - 0.72, x + 0.72, Y + 0.01, frontFloor - 0.82, lod, {
            shutters: false,
          });
      }
    } else {
      rows(out, w, n, lod, { balcony: i === 3, canopies });
    }
  }
  stairs(out, lod);
  roof(out, lod);
  flag(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
