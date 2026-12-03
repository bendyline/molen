import {
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  carved: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.92 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.93 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81, metallic: 0.12 },
};

const [cx, cz] = site.baseCenter;
const tau = Math.PI * 2;
const terra = rgb('ad6d4f');
const red = rgb('93583f');
const umber = rgb('754a39');
const buff = rgb('c59c75');
const bronze = rgb('8a644d');
const cream = rgb('d1c6a9');
const slit = rgb('3e322b');
const frameRed = rgb('ae7152');
const iron = rgb('4e463c');
const foundation = rgb('a28f77');

const mix = (a, b, t) => a + (b - a) * t;
const tint = (i, j = 0) => 0.9 + ((i * 19 + j * 11 + 353) % 22) / 100;
const mul = (c, t) => c.map((x) => Math.min(0.99, x * t));
const p = (a, y, r) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
const plan = (a, r) => {
  const [x, , z] = p(a, 0, r);
  return [x, z];
};
const fac = (a, b, r) => wallFace(plan(b, r), plan(a, r));
const face = (out, slot, f, l, r, lo, hi, d, col) =>
  quad4(out, slot, f.P(l, lo, d), f.P(r, lo, d), f.P(r, hi, d), f.P(l, hi, d), col);

function envelope(q, y) {
  return mix(
    q.rootRadius,
    q.topRadius,
    Math.min(1, Math.max(0, (y - q.start) / (q.end - q.start))),
  );
}
function fluting(q, a, level) {
  if (level === 0 || !q.relief) return 0.0;
  const n = 24 * (a / tau + 0.25);
  const j = Math.floor(n + 1e-9);
  const f = 2 * Math.min(1, Math.max(0, n - j)) - 1;
  const round = q.type === 'round' || (q.type === 'alternating' && (j + 24) % 2 === 0);
  const profile = round ? Math.sqrt(Math.max(0, 1 - f * f)) : 1 - Math.abs(f);
  return q.relief * (1 - profile);
}

function skin(out, slot, n, lo, hi, rad, col) {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const color = typeof col === 'function' ? col(i) : col;
    quad4(
      out,
      slot,
      p(a, lo, rad(a, lo)),
      p(a, hi, rad(a, hi)),
      p(b, hi, rad(b, hi)),
      p(b, lo, rad(b, lo)),
      color,
    );
  }
}

function shaft(out, q, index, level) {
  const upper = index >= 3;
  const top = q.end - (index === 4 ? 1.36 : 1.64);
  const low = q.start - (index === 0 ? 0 : 0.94);
  const rows =
    level === 0
      ? 1
      : level === 1
        ? 3
        : Math.max(3, Math.round((top - low) / (level === 2 ? 2.2 : 0.83)));
  const n = upper ? [12, 16, 30, 48][level] : [16, 48, 72, 120][level];
  const radius = (a, y) => envelope(q, y) - fluting(q, a, level);
  for (let j = 0; j < rows; j++) {
    const a = mix(low, top, j / rows),
      b = mix(low, top, (j + 1) / rows);
    const material = upper
      ? index === 3 && j > 0 && j < rows - 1
        ? 'marble'
        : 'sandstone'
      : 'sandstone';
    skin(out, material, n, a, b, radius, (i) => {
      if (upper) {
        return material === 'marble'
          ? mul(cream, tint(i, 3))
          : mul(index === 3 ? buff : terra, tint(i, j));
      }
      const id = i * 7 + j * 23 + index * 9;
      const accent = level >= 2 && id % 31 < 3;
      const plain = level >= 2 && id % 9 < 3 ? red : terra;
      return mul(accent ? buff : plain, tint(Math.floor(i / (level === 3 ? 5 : 3)), j));
    });
  }
}

function inscriptionBand(out, q, index, y, level) {
  const upper = index >= 3;
  const n = upper ? [12, 16, 24, 48][level] : [16, 24, 48, 120][level];
  const h = upper ? 0.35 : index === 0 ? 0.64 : 0.59;
  const offsets =
    level === 3
      ? [
          [0, 0.04],
          [0.07, 0.14],
          [h * 0.29, 0.105],
          [h * 0.79, 0.095],
          [h, 0.08],
          [h + 0.064, 0.02],
        ]
      : level === 2
        ? [
            [0, 0.04],
            [h * 0.19, 0.13],
            [h + 0.02, 0.052],
          ]
        : [
            [0, 0.025],
            [h, 0.055],
          ];
  for (let j = 1; j < offsets.length; j++) {
    const [a, r] = offsets[j - 1],
      [b, R] = offsets[j];
    skin(
      out,
      'carved',
      n,
      y + a,
      y + b,
      (angle, yy) => envelope(q, yy) - fluting(q, angle, level) + mix(r, R, (yy - y - a) / (b - a)),
      j % 2 === 0 ? mul(bronze, 1.07) : mul(umber, 0.94),
    );
  }
  if (level < 2 || upper) return;
  const count = level === 3 ? 72 : 24;
  for (let j = 0; j < count; j++) {
    const a = ((j + 0.25) * tau) / count,
      b = ((j + 0.75) * tau) / count,
      t = (a + b) / 2;
    // Paired diamonds and bevelled ribs give the carved band its cadence.
    const corner = (aa, yy) => p(aa, yy, envelope(q, yy) - fluting(q, aa, level) + 0.155);
    const hh = y + h * 0.55,
      g = h * 0.225;
    const color = mul(buff, tint(j, index) * 0.87);
    tri(out, 'carved', corner(a, hh), corner(t, hh + g), corner(b, hh), color);
    tri(out, 'carved', corner(a, hh), corner(b, hh), corner(t, hh - g), color);
    if (level === 3) {
      const l = y + h * 0.16;
      const u = ((j + 0.14) * tau) / count,
        v = ((j + 0.34) * tau) / count;
      skinStroke(out, q, [u, v], l, l + 0.073, 0.139, level, mul(bronze, tint(j) * 1.1));
    }
  }
}

function skinStroke(out, q, [a, b], lo, hi, d, level, col) {
  const P = (ang, y) => p(ang, y, envelope(q, y) - fluting(q, ang, level) + d);
  quad4(out, 'carved', P(a, lo), P(a, hi), P(b, hi), P(b, lo), col);
}

function balconyProfile(out, q, index, level) {
  const peak = q.end,
    r = q.upperGalleryRadius,
    base = q.topRadius;
  const n =
    level === 0
      ? 12
      : level === 1
        ? 24
        : level === 2
          ? index <= 2
            ? 48
            : 24
          : index <= 2
            ? 72
            : 48;
  const drop = index === 0 ? 3.43 : index === 1 ? 2.63 : index === 2 ? 2.29 : 1.76;
  const course = [
    [1, base - 0.035],
    [0.91, base + 0.09],
    [0.779, mix(base, r, 0.23)],
    [0.66, mix(base, r, 0.37)],
    [0.55, mix(base, r, 0.49)],
    [0.46, r - 0.119],
    [0.36, r - 0.09],
    [0.25, r],
    [0.175, r],
    [0.1, r + 0.07],
    [0.045, r + 0.06],
    [0, r - 0.07],
  ];
  const rows =
    level < 2 ? [0, 4, 7, 11] : level === 2 ? [0, 2, 4, 6, 8, 11] : course.map((_, i) => i);
  const table = rows.map((i) => [0.7 + (drop - 0.7) * course[i][0], course[i][1]]);
  const y = (d) => peak - d;
  const scallop = (a) => {
    if (level === 0 || index >= 3) return 0.0;
    return (1 - Math.cos(24 * a)) * 0.049;
  };
  for (let i = 1; i < table.length; i++) {
    const [s, R] = table[i - 1],
      [t, T] = table[i];
    skin(
      out,
      'carved',
      n,
      y(s),
      y(t),
      (a, h) => mix(R, T, (h - y(s)) / (y(t) - y(s))) - scallop(a),
      (j) => mul(i % 3 === 0 ? umber : i % 2 === 1 ? terra : bronze, tint(Math.floor(j / 3), i)),
    );
  }
  const deckY = peak - 0.72;
  const inner = index === 4 ? 0.0 : site.storeys[index + 1].rootRadius - 0.18;
  for (let j = 0; j < n; j++) {
    const a = (j * tau) / n,
      b = ((j + 1) * tau) / n;
    const outside = r + 0.065;
    if (index === 4)
      tri(out, 'base', p(b, deckY, outside), p(a, deckY, outside), [cx, deckY, cz], foundation);
    else
      quad4(
        out,
        'base',
        p(b, deckY, outside),
        p(a, deckY, outside),
        p(a, deckY, inner),
        p(b, deckY, inner),
        foundation,
      );
  }
  if (level >= 2) muqarnas(out, q, index, drop, table, level);
  galleryRail(out, q, index, level);
}

function lobedNiche(out, f, u, y, w, h, deep, level, col) {
  const spring = y + h - w * 0.55,
    r = w / 2;
  const arch = pointedArch(r, w * 0.55, level === 3 ? 4 : 2);
  const point = ([a, b], d, s = 1) => f.P(u + a * s, spring + b * s, d);
  fan(
    out,
    'recess',
    [f.P(u - r, y, deep), f.P(u + r, y, deep), ...arch.toReversed().map((p) => point(p, deep))],
    mul(slit, 0.9),
  );
  for (let j = 1; j < arch.length; j++) {
    const a = arch[j - 1],
      b = arch[j];
    quad4(
      out,
      'carved',
      point(a, deep),
      point(b, deep),
      point(b, deep + 0.044, 1.15),
      point(a, deep + 0.044, 1.15),
      col,
    );
  }
  if (level === 3)
    for (const s of [-1, 1]) {
      const a = u + s * r;
      face(out, 'carved', f, a - 0.039, a + 0.039, y - 0.01, spring + 0.02, deep + 0.026, col);
    }
}

function balconyRadius(table, depth) {
  const step = table.findIndex(([height]) => height <= depth);
  if (step === -1) return table.at(-1)[1];
  if (step === 0) return table[0][1];
  const [upper, r1] = table[step];
  const [lower, r0] = table[step - 1];
  return mix(r0, r1, (lower - depth) / (lower - upper));
}

function muqarnas(out, q, index, drop, table, level) {
  const top = q.end;
  const sectors = index <= 2 ? (level === 3 || index === 0 ? 24 : 16) : level === 3 ? 16 : 10;
  const rows = level === 3 ? (index === 0 ? 3 : 2) : index === 0 ? 2 : 1;
  for (let j = 0; j < rows; j++) {
    const y = top - drop + 0.34 + ((drop - 0.96) * j) / rows;
    const h = ((drop - 1.03) / rows) * 0.8;
    const r = balconyRadius(table, top - y - h) + 0.054;
    for (let i = 0; i < sectors; i++) {
      const a = ((i + (j % 2) * 0.5) * tau) / sectors,
        b = a + tau / sectors;
      const f = fac(a, b, r);
      const w = f.length * 0.66,
        m = f.length / 2;
      const col = mul(j % 2 ? frameRed : bronze, tint(i, j));
      if (level === 3 && index < 2) {
        fbox(
          out,
          'carved',
          f,
          m - w * 0.66,
          m + w * 0.66,
          y - 0.043,
          y + h + 0.035,
          -0.32,
          0.025,
          col,
        );
      }
      lobedNiche(out, f, m, y, w, h, 0.051, level, col);
      if (level === 3) {
        face(out, 'carved', f, m - w * 0.65, m + w * 0.65, y - 0.08, y - 0.014, 0.07, col);
        for (const s of [-1, 1]) {
          const x = m + s * (w * 0.58);
          fbox(
            out,
            'carved',
            f,
            x - 0.044,
            x + 0.044,
            y - 0.039,
            y + h * 0.8,
            -0.079,
            0.077,
            mul(terra, tint(i)),
          );
        }
      }
    }
  }
}

function galleryRail(out, q, index, level) {
  const r = q.upperGalleryRadius + 0.045,
    peak = q.end,
    y0 = peak - 0.731;
  const count = index <= 2 && level > 0 ? 24 : 16;
  const slot = index === 4 ? 'iron' : 'carved';
  const col = index === 4 ? iron : frameRed;
  if (level <= 1) {
    skin(out, slot, count, y0, peak, () => r, mul(col, 0.96));
    return;
  }
  for (let j = 0; j < count; j++) {
    const a = (j * tau) / count,
      b = ((j + 1) * tau) / count,
      f = fac(a, b, r);
    const h = 0.671,
      ll = 0.04,
      rr = f.length - 0.053;
    fbox(out, slot, f, ll, rr, y0, y0 + 0.097, -0.04, 0.045, mul(col, 0.96));
    fbox(out, slot, f, ll, rr, y0 + h - 0.082, y0 + h, -0.04, 0.046, col);
    if (level === 2 || index === 4) {
      face(out, slot, f, 0.03, 0.115, y0, y0 + h + 0.06, 0.039, mul(col, tint(j)));
      const m = (ll + rr) / 2;
      if (index === 4)
        face(out, slot, f, m - 0.021, m + 0.021, y0 + 0.08, y0 + h - 0.066, 0.038, col);
    } else {
      const m = (ll + rr) / 2,
        segments = 16,
        hy = (y0 + y0 + h) / 2;
      const P = (i, inner) => {
        const a = (tau * i) / segments,
          u = Math.cos(a),
          v = Math.sin(a);
        const s = inner ? 0.58 + 0.24 * Math.cos(4 * a) : 1 / Math.max(Math.abs(u), Math.abs(v));
        const width = (rr - ll) / 2,
          height = h * 0.386;
        return f.P(m + u * s * width, hy + v * s * height, 0.052);
      };
      for (let i = 0; i < segments; i++) {
        quad4(
          out,
          slot,
          P(i, false),
          P(i + 1, false),
          P(i + 1, true),
          P(i, true),
          mul(col, tint(i, j)),
        );
      }
      fbox(out, slot, f, 0.026, 0.107, y0, y0 + h + 0.071, -0.049, 0.089, mul(col, tint(j)));
    }
  }
}

function northPortal(out, level) {
  const r = 7.1,
    z = cz - r;
  const f = wallFace([cx + 2.2, z], [cx - 2.2, z]);
  const m = f.length / 2,
    bottom = 1.37;
  fbox(out, 'sandstone', f, 0.53, 3.87, bottom, 6.95, -0.59, 0.108, mul(terra, 0.93));
  fbox(out, 'base', f, 0.44, 3.96, 6.89, 7.11, -0.55, 0.37, buff);
  if (level === 0) return;
  const radius = 1.04,
    start = bottom + 0.14,
    spring = 4.55;
  const q = pointedArch(radius, 1.38, level === 3 ? 9 : level === 2 ? 5 : 3);
  const P = ([a, b], d, s = 1) => f.P(m + a * s, spring + b * s, d);
  fan(
    out,
    'recess',
    [
      f.P(m - radius, start, 0.121),
      f.P(m + radius, start, 0.121),
      ...q.toReversed().map((k) => P(k, 0.121)),
    ],
    slit,
  );
  for (let i = 1; i < q.length; i++) {
    const a = q[i - 1],
      b = q[i];
    quad4(
      out,
      'carved',
      P(a, 0.156),
      P(b, 0.156),
      P(b, 0.246, 1.207),
      P(a, 0.246, 1.207),
      mul(buff, tint(i)),
    );
  }
  for (const s of [-1, 1]) {
    const u = m + s * 1.25;
    fbox(out, 'carved', f, u - 0.128, u + 0.128, start - 0.07, 4.62, 0.043, 0.29, buff);
  }
  for (const [i, y] of [4.35, 6.49, 6.72].entries()) {
    fbox(
      out,
      'carved',
      f,
      0.61,
      3.79,
      y,
      y + 0.13,
      0.075,
      0.241,
      mul(i === 0 ? buff : bronze, 1.1),
    );
  }
  if (level >= 2) {
    for (let j = -5; j <= 5; j++) {
      const u = m + j * 0.155;
      fbox(out, 'iron', f, u - 0.019, u + 0.019, start + 0.12, 4.34, 0.127, 0.165, iron);
    }
    for (const y of [1.7, 2.57, 3.52]) {
      face(out, 'iron', f, m - 0.94, m + 0.94, y, y + 0.042, 0.168, iron);
    }
    for (let j = 0; j < 3; j++) {
      const y = 4.69 + j * 0.29,
        n = 9 - j * 2;
      for (let i = 0; i < n; i++) {
        const u = m + (i - (n - 1) / 2) * 0.168;
        fan(
          out,
          'carved',
          [
            f.P(u - 0.074, y, 0.172),
            f.P(u, y - 0.08, 0.172),
            f.P(u + 0.074, y, 0.172),
            f.P(u, y + 0.08, 0.172),
          ],
          mul(buff, tint(i, j)),
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      const D = 0.17 * (5 - i);
      fbox(
        out,
        'base',
        f,
        m - 1.27,
        m + 1.27,
        0.11,
        mix(0.28, bottom, (i + 1) / 5),
        D - 0.17,
        D,
        foundation,
      );
    }
  }
}

function stairSlits(out, q, index, level) {
  if (level < 1) return;
  const spots =
    index === 0
      ? [
          [0.33, 12.3],
          [-1.01, 18.4],
          [2.91, 23.7],
        ]
      : [
          [-1.54, q.start + 1.02],
          [0.67, mix(q.start, q.end, 0.57)],
        ];
  for (const [a, y] of spots) {
    const radius = envelope(q, y) + 0.026,
      f = fac(a - 0.12, a + 0.12, radius);
    const m = f.length / 2,
      w = index === 0 ? 0.24 : index < 3 ? 0.64 : 0.47,
      h = index === 0 ? 0.71 : index < 3 ? 1.02 : 0.79;
    face(out, 'recess', f, m - w / 2, m + w / 2, y, y + h, 0.071, slit);
    if (level >= 2) {
      for (const [dy, hh] of [
        [-0.072, 0.072],
        [h, 0.11],
      ]) {
        fbox(
          out,
          'carved',
          f,
          m - 0.12 - w / 2,
          m + 0.12 + w / 2,
          y + dy,
          y + dy + hh,
          -0.043,
          0.112,
          buff,
        );
      }
    }
  }
}

function build(out, level) {
  const rootR = site.storeys[0].rootRadius;
  const n = [16, 32, 48, 64][level];
  lathe(
    out,
    'base',
    [cx, cz],
    [
      [-0.84, rootR * 0.999, rootR * 0.999],
      [0.02, rootR, rootR],
      [0.301, rootR, rootR],
      [0.52, rootR * 0.987, rootR * 0.987],
      [1.42, rootR * 0.979, rootR * 0.979],
    ],
    n,
    foundation,
  );
  for (const [i, storey] of site.storeys.entries()) {
    shaft(out, storey, i, level);
    if (level > 0) for (const h of storey.bands) inscriptionBand(out, storey, i, h, level);
    balconyProfile(out, storey, i, level);
    stairSlits(out, storey, i, level);
  }
  northPortal(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
