import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.48 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  cloth: { slot: 'trim', graph: 'fabric_canvas', doubleSided: true, roughness: 0.92 },
};
const {
  frame: { axis, front },
  parts,
} = site;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const xz = ([x, z]) => [P(x, 0, z)[0], P(x, 0, z)[2]];
const c = {
  wall: rgb('c2ae90'),
  lighter: rgb('d4c2a2'),
  buff: rgb('cbb491'),
  shade: rgb('978773'),
  stone: rgb('ccb899'),
  steps: rgb('aa9780'),
  tile: rgb('a77655'),
  inner: rgb('997357'),
  timber: rgb('675342'),
  panel: rgb('514336'),
  glass: rgb('515353'),
  iron: rgb('5b5852'),
  gilt: rgb('caa75b'),
  red: rgb('a43e32'),
  blue: rgb('52788b'),
};
const tune = (rgb, f) => rgb.map((x) => x * f);
const face = (out, slot, F, left, right, b, t, d, col) =>
  quad4(out, slot, F.P(left, b, d), F.P(right, b, d), F.P(right, t, d), F.P(left, t, d), col);
const interpolate = (a, b, f) => a + (b - a) * f;
const stairs = (out, F, u, w, floor) => {
  for (const [inside, toe, y] of [
    [0, 0.34, floor],
    [0.34, 0.73, floor - 0.156],
    [0.73, 1.11, floor - 0.306],
  ]) {
    fbox(out, 'paving', F, u - w * 0.54, u + w * 0.54, -1.05, y, inside, toe, c.steps);
  }
};

function opening(x, width, low, height, rise = 0, style = 'window', divisions = 1) {
  return { x, width, low, high: low + height, rise, style, divisions };
}
const head = (entry, level, offset = 0) => {
  const { x, width, high, rise } = entry;
  const half = width / 2 + offset;
  if (rise === 0)
    return [
      [x - half, high + offset],
      [x + half, high + offset],
    ];
  return pointedArch(half, rise + offset, level > 1 ? 6 : 4).map(([u, v]) => [
    x + u,
    high - rise + v,
  ]);
};
const path = (e, level, offset = 0) => [
  [e.x - e.width / 2 - offset, e.low - offset],
  ...head(e, level, offset),
  [e.x + e.width / 2 + offset, e.low - offset],
];
function trim(out, F, inner, outer, a, b, col) {
  for (let i = 1; i < inner.length; i++) {
    const points = [inner[i - 1], inner[i], outer[i], outer[i - 1]].map(([u, y]) => F.P(u, y, b));
    quad4(out, 'stone', ...points, col);
    const inside = [inner[i - 1], inner[i], inner[i], inner[i - 1]].map(([u, y], k) =>
      F.P(u, y, k < 2 ? a : b),
    );
    quad4(out, 'stone', ...inside, tune(col, 0.91));
  }
}
function panels(out, F, entry, level) {
  const { x, width, low, high, rise, style, divisions } = entry;
  const h = head(entry, level);
  const u0 = x - width / 2,
    u1 = x + width / 2;
  const d = level <= 1 ? 0.025 : style === 'gallery' ? -0.16 : -0.37;
  const sill = style !== 'mainDoor' && style !== 'door';
  const door = style === 'mainDoor' || style === 'door';
  const yDoor = style === 'mainDoor' ? low + 2.97 : high;
  fan(
    out,
    door && style !== 'mainDoor' ? 'wood' : 'glass',
    [
      F.P(u0, low, d),
      F.P(u1, low, d),
      ...h
        .slice()
        .reverse()
        .map(([u, y]) => F.P(u, y, d)),
    ],
    door && style !== 'mainDoor' ? c.timber : c.glass,
  );
  if (level <= 1) return;
  quad4(
    out,
    'stone',
    F.P(u0, low, 0.08),
    F.P(u1, low, 0.08),
    F.P(u1, low, d - 0.015),
    F.P(u0, low, d - 0.015),
    c.stone,
  );
  if (style === 'mainDoor') {
    face(out, 'wood', F, u0 + 0.105, u1 - 0.105, low, yDoor, d + 0.015, c.timber);
    const pieces = 2;
    for (let j = 0; j < pieces; j++) {
      const cx = u0 + (width * (j + 0.5)) / pieces;
      for (const k of [0.42, 1.09, 1.76, 2.43])
        fbox(
          out,
          'wood',
          F,
          cx - width * 0.19,
          cx + width * 0.19,
          low + k - 0.23,
          low + k + 0.21,
          d + 0.024,
          d + 0.047,
          c.panel,
        );
    }
    const st = yDoor + 0.071;
    for (const u of [u0 + 0.35, x, u1 - 0.35])
      fbox(
        out,
        'stone',
        F,
        u - 0.12,
        u + 0.12,
        st,
        high - 0.28 - (u === x ? 0 : rise * 0.45),
        d + 0.06,
        d + 0.1,
        c.buff,
      );
    fbox(
      out,
      'stone',
      F,
      u0 + 0.12,
      u1 - 0.12,
      yDoor - 0.075,
      yDoor + 0.117,
      d + 0.016,
      d + 0.115,
      c.buff,
    );
  }
  if (style === 'door') {
    for (let i = 0; i < 4; i++) {
      const u = interpolate(u0 + 0.17, u1 - 0.17, (i + 0.5) / 4);
      fbox(
        out,
        'wood',
        F,
        u - 0.044,
        u + 0.044,
        low + 0.1,
        high - 0.28,
        d + 0.016,
        d + 0.04,
        c.panel,
      );
    }
  }
  const a = path(entry, level),
    outer = path(entry, level, style === 'mainDoor' ? 0.23 : 0.126);
  trim(out, F, a, outer, d, 0.091, c.stone);
  if (style === 'mainDoor' || (rise > 0 && style !== 'gallery' && level > 1)) {
    const radius = style === 'mainDoor' ? 0.54 : 0.26;
    trim(out, F, outer, path(entry, level, radius), 0.091, 0.166, tune(c.stone, 0.9));
  }
  if (sill)
    fbox(
      out,
      'stone',
      F,
      u0 - 0.16,
      u1 + 0.16,
      low - 0.133,
      low - 0.028,
      -0.1,
      0.21,
      tune(c.stone, 1.02),
    );
  if (door) return;
  const spring = high - rise;
  for (let i = 1; i <= divisions; i++) {
    const m = interpolate(u0, u1, i / (divisions + 1));
    fbox(
      out,
      'stone',
      F,
      m - 0.037,
      m + 0.037,
      low + 0.036,
      spring + 0.017,
      d + 0.013,
      d + 0.068,
      c.stone,
    );
  }
  if (level > 1 && style !== 'gallery') {
    const bar = low + (spring - low) * 0.67;
    fbox(
      out,
      'stone',
      F,
      u0 + 0.026,
      u1 - 0.026,
      bar - 0.034,
      bar + 0.039,
      d + 0.019,
      d + 0.067,
      c.stone,
    );
    const n = divisions + 1;
    for (let i = 0; i < n; i++) {
      const m = interpolate(u0, u1, (i + 0.5) / n);
      const base = rise ? spring - 0.31 : high - 0.89;
      const R = width / (2 * n) - 0.043;
      if (R < 0.055) continue;
      const l = F.P(m - R, base, d + 0.103),
        m0 = F.P(m, base + 0.36, d + 0.103),
        r = F.P(m + R, base, d + 0.103);
      beam(out, 'stone', l, m0, 0.058, 0.047, c.buff);
      beam(out, 'stone', m0, r, 0.058, 0.047, c.buff);
    }
  }
}
function wall(out, F, bottom, top, apertures, level, col) {
  if (level <= 1 || apertures.length === 0) {
    face(out, 'wall', F, 0, F.length, bottom, top, 0, col);
    for (const row of apertures) {
      if (level === 1 || row.style === 'mainDoor') panels(out, F, row, level);
    }
    return;
  }
  const rows = apertures.map((e) => ({ ...e, arc: head(e, level) }));
  const slots = [0, F.length, ...rows.flatMap((e) => e.arc.map(([x]) => x))].sort((a, b) => a - b);
  for (let j = 1; j < slots.length; j++) {
    const l = slots[j - 1],
      r = slots[j];
    if (r - l < 1e-5) continue;
    const mid = (l + r) * 0.5;
    let yL = bottom,
      yR = bottom;
    for (const e of rows
      .filter((e) => Math.abs(e.x - mid) < e.width * 0.5)
      .sort((a, b) => a.low - b.low)) {
      if (e.low - yL > 1e-4 && e.low - yR > 1e-4)
        quad4(out, 'wall', F.P(l, yL, 0), F.P(r, yR, 0), F.P(r, e.low, 0), F.P(l, e.low, 0), col);
      const k = e.arc.findIndex(([x]) => x > mid),
        a = e.arc[k - 1],
        b = e.arc[k];
      const h = (u) => interpolate(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
      yL = h(l);
      yR = h(r);
    }
    if (top - yL > 1e-5 && top - yR > 1e-5)
      quad4(out, 'wall', F.P(l, yL, 0), F.P(r, yR, 0), F.P(r, top, 0), F.P(l, top, 0), col);
  }
  for (const row of rows) panels(out, F, row, level);
}

function cornice(out, F, height, level) {
  fbox(out, 'stone', F, 0, F.length, height - 0.165, height + 0.055, -0.075, 0.23, c.stone);
  if (level > 1)
    fbox(
      out,
      'stone',
      F,
      0,
      F.length,
      height - 0.23,
      height - 0.16,
      -0.033,
      0.126,
      tune(c.stone, 0.9),
    );
}
function battlement(out, F, roof, level, conf) {
  if (F.length < 2) return;
  const n = Math.max(1, Math.round(F.length / conf.step)),
    pitch = F.length / n;
  const lip = conf.lip === undefined ? 0.16 : conf.lip;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch,
      w = Math.min(pitch * 0.65, conf.wide);
    if (level === 0) {
      face(out, 'wall', F, u - w / 2, u + w / 2, roof - 0.055, roof + conf.height, -0.011, c.wall);
      quad4(
        out,
        'wall',
        F.P(u - w / 2, roof + conf.height, -0.011),
        F.P(u + w / 2, roof + conf.height, -0.011),
        F.P(u + w / 2, roof + conf.height, -0.58),
        F.P(u - w / 2, roof + conf.height, -0.58),
        c.wall,
      );
      continue;
    }
    fbox(
      out,
      'wall',
      F,
      u - w / 2,
      u + w / 2,
      roof - 0.055,
      roof + conf.height,
      -0.58,
      -0.011,
      c.wall,
    );
    if (level === 1) continue;
    fbox(
      out,
      'stone',
      F,
      u - w * 0.565,
      u + w * 0.565,
      roof + conf.height - 0.17,
      roof + conf.height + 0.039,
      -0.68,
      0.033,
      c.stone,
    );
    if (level > 2) {
      for (const s of [-0.29, 0, 0.29]) {
        const q = u + s * w;
        const a = F.P(q - 0.12, roof + conf.height + 0.03, -0.16),
          b = F.P(q + 0.12, roof + conf.height + 0.03, -0.16);
        const tip = F.P(q, roof + conf.height + 0.233, -0.15);
        tri(out, 'stone', a, b, tip, c.stone);
        tri(
          out,
          'stone',
          b,
          a,
          tip.map((x, j) => (j === 1 ? x : x - 0.006)),
          c.stone,
        );
      }
      if (lip)
        fbox(
          out,
          'stone',
          F,
          u - w * 0.53,
          u + w * 0.53,
          roof + 0.1,
          roof + 0.15,
          -0.033,
          0.055,
          tune(c.stone, 0.9),
        );
    }
  }
}
function roofDeck(out, ring, y, col) {
  fan(
    out,
    'paving',
    outwardRing(ring).map(([x, z]) => [x, y, z]),
    col,
  );
}
function hips(out, a, b, c0, d, lo, hi, crestA, crestB, lighter) {
  const A = P(a, lo, c0),
    B = P(b, lo, c0),
    C = P(b, lo, d),
    D = P(a, lo, d);
  const u = (a + b) * 0.5,
    E = P(u, hi, crestA),
    F = P(u, hi, crestB);
  quad4(out, 'tile', A, D, F, E, tune(c.tile, 0.91));
  quad4(out, 'tile', B, E, F, C, lighter);
  tri(out, 'tile', A, E, B, tune(c.tile, 0.92));
  tri(out, 'tile', D, C, F, tune(c.tile, 0.89));
}
const fa = (F, p) => F.length * p;
const equal = (x, n) => Array.from({ length: n }, (_, i) => ((i + 0.5) * x) / n);
function facadePlan(kind, F, side) {
  if (kind === 'tower' && side === 'front')
    return [
      opening(fa(F, 0.51), 1.92, 3.31, 4.93, 1.28, 'window', 1),
      opening(fa(F, 0.51), 1.93, 11.03, 3.91, 0, 'window', 2),
      opening(fa(F, 0.53), 1.02, 18.33, 2.33, 0, 'window', 1),
    ];
  if (kind === 'tower' && side === 'court')
    return [opening(fa(F, 0.47), 1.2, 12.33, 2.0), opening(fa(F, 0.51), 0.79, 18.1, 1.73)];
  if (kind === 'hall' && side === 'front')
    return [
      opening(fa(F, 0.2), 2.45, 1.43, 8.13, 2.2, 'window', 2),
      opening(fa(F, 0.5), 4.4, 0.24, 10.1, 3.73, 'mainDoor'),
      opening(fa(F, 0.8), 2.45, 1.43, 8.13, 2.2, 'window', 2),
    ];
  if (kind === 'hall' && side === 'back')
    return [
      opening(fa(F, 0.51), 2.5, 0.72, 5.17, 1.67, 'door'),
      opening(fa(F, 0.18), 1.7, 4.32, 4.63, 1.28),
      opening(fa(F, 0.79), 1.69, 4.26, 4.66, 1.27),
    ];
  if (kind === 'hall' && side === 'east')
    return [0.16, 0.4, 0.64, 0.85].map((x) =>
      opening(fa(F, x), 2.25, 2.42, 7.42, 1.81, 'window', 2),
    );
  if (kind === 'hall' && side === 'court')
    return F.length > 13
      ? [
          opening(fa(F, 0.28), 2.3, 0.44, 6.6, 1.95, 'door'),
          opening(fa(F, 0.68), 2.24, 3.79, 6.16, 1.82, 'window', 2),
        ]
      : [];
  if (kind === 'consulate' && ['front', 'court', 'west'].includes(side)) {
    const n = side === 'west' ? 2 : 4;
    const rows = equal(F.length, n).flatMap((x) => [
      opening(x, 1.64, 2.09, 2.52, 0, 'door'),
      opening(x, 1.91, 7.12, 5.21, 0, 'window', 2),
    ]);
    return [
      ...rows,
      ...equal(F.length, side === 'west' ? 4 : 8).map((x) =>
        opening(x, 1.01, 15.56, 1.9, 0.24, 'gallery', 0),
      ),
    ];
  }
  if (kind === 'low' && side === 'court')
    return [
      opening(fa(F, 0.24), 1.09, 0.36, 2.5, 0.31, 'door'),
      opening(fa(F, 0.51), 0.91, 1.16, 1.22),
      opening(fa(F, 0.74), 1.3, 0.37, 2.56, 0.31, 'door'),
    ];
  return [];
}
const configs = {
  tower: { top: 23.02, cap: 1.72, step: 1.64, wide: 1.12 },
  hall: { top: 15.93, cap: 1.14, step: 1.97, wide: 1.14 },
  consulate: { top: 18.76, cap: 1.36, step: 2.03, wide: 1.12 },
  low: { top: 4.54, cap: 0, step: 0, wide: 0 },
};
function role(kind, a, b) {
  const [u, v] = a.map((x, i) => (x + b[i]) * 0.5);
  const x = Math.abs(a[0] - b[0]),
    z = Math.abs(a[1] - b[1]);
  const along = x > z;
  if (kind === 'consulate')
    return along ? (v > 15 ? 'front' : 'court') : u < -20 ? 'west' : 'joint';
  if (kind === 'tower') return along ? (v > 15 ? 'front' : 'court') : 'joint';
  if (kind === 'low') return along ? (v > -15 ? 'court' : 'back') : 'joint';
  if (along) return v > 15 ? 'front' : v < -16 ? 'back' : 'joint';
  return u > 16 ? 'east' : u < -2 && v < 5 ? 'court' : 'joint';
}
function ornaments(out, F, kind, side, level) {
  if (kind === 'hall' && ['front', 'east', 'back'].includes(side)) {
    const n = side === 'east' ? 5 : 4;
    for (let i = 0; i < n; i++) {
      const u = interpolate(0.19, F.length - 0.19, i / (n - 1));
      fbox(out, 'wall', F, u - 0.108, u + 0.108, 1.6, 15.74, -0.04, 0.198, tune(c.wall, 0.93));
      if (level > 1) {
        fbox(out, 'stone', F, u - 0.22, u + 0.22, 14.76, 14.97, 0.016, 0.3, c.stone);
        fbox(out, 'stone', F, u - 0.12, u + 0.12, 10.91, 11.04, 0.14, 0.245, tune(c.stone, 0.88));
      }
    }
    if (level > 0 && side === 'front') {
      for (const f of [0.3, 0.5, 0.7]) {
        const u = F.length * f;
        const A = F.P(u - 0.19, 13.14, 0.11),
          B = F.P(u + 0.19, 13.14, 0.11),
          C = F.P(u, 13.73, 0.18);
        tri(out, 'stone', A, B, C, c.buff);
      }
    }
  }
  if (level > 1 && kind === 'consulate' && side !== 'joint') {
    cornice(out, F, 14.91, level);
    cornice(out, F, 18.37, level);
    for (const u of equal(F.length, side === 'west' ? 4 : 8)) {
      const w = 0.34;
      const ps = [
        [u - w, 14.99],
        [u - 0.25, 15.35],
        [u + 0.25, 15.35],
        [u + w, 14.99],
      ];
      fan(out, 'stone', ps.map(([x, y]) => F.P(x, y, 0.144)).reverse(), c.buff);
      if (level > 1) {
        for (const s of [-1, 1]) {
          const A = F.P(u + s * 0.68, 15.59, 0.113),
            B = F.P(u + s * 0.69, 17.96, 0.147);
          beam(out, 'stone', A, B, 0.106, 0.095, tune(c.stone, 0.91));
        }
        fbox(out, 'stone', F, u - 0.29, u + 0.29, 17.62, 17.78, 0.12, 0.202, c.buff);
      }
    }
  }
  if (level > 1 && kind === 'tower' && side === 'front') {
    fbox(out, 'stone', F, F.length * 0.23, F.length * 0.37, 20.95, 21.5, -0.12, 0.91, c.shade);
    fbox(out, 'stone', F, F.length * 0.8, F.length * 0.91, 21.07, 21.52, -0.01, 0.76, c.shade);
  }
}
function main(out, kind, level) {
  const local = outwardRing(parts[kind]);
  const conf = configs[kind];
  for (let i = 0; i < local.length; i++) {
    const a = local[i],
      b = local[(i + 1) % local.length];
    const F = wallFace(xz(a), xz(b));
    const side = role(kind, a, b);
    const rows = facadePlan(kind, F, side);
    wall(out, F, -1.2, conf.top, rows, level, side === 'court' ? tune(c.wall, 1.035) : c.wall);
    if (side !== 'joint' && F.length > 2.0 && level > 0) {
      const open = rows.filter((e) => e.low < 1.08).sort((a, b) => a.x - b.x);
      let left = 0;
      for (const e of open) {
        fbox(
          out,
          'stone',
          F,
          left,
          e.x - e.width * 0.5,
          -1.12,
          1.08,
          -0.054,
          0.115,
          tune(c.steps, 0.97),
        );
        left = e.x + e.width * 0.5;
      }
      fbox(out, 'stone', F, left, F.length, -1.12, 1.08, -0.054, 0.115, tune(c.steps, 0.97));
      for (const e of rows.filter((e) => e.style === 'mainDoor'))
        stairs(out, F, e.x, e.width, e.low);
      ornaments(out, F, kind, side, level);
    }
    if ((conf.cap > 0 && side !== 'joint') || kind === 'tower') {
      if (level > 0) cornice(out, F, conf.top - 0.12, level);
      battlement(out, F, conf.top, level, { height: conf.cap, step: conf.step, wide: conf.wide });
    }
  }
  if (kind === 'hall') {
    const [a, b, c0, d, e, f, g, h] = parts.hall;
    const sideAt = (z) => [interpolate(d[0], e[0], (z - d[1]) / (e[1] - d[1])), z];
    const m = sideAt(h[1]),
      n = sideAt(g[1]);
    for (const ring of [
      [a, b, d, m, h],
      [b, c0, d],
      [h, g, n, m],
      [g, f, e, n],
    ])
      roofDeck(out, ring.map(xz), 15.42, c.steps);
    hips(out, -2.78, 20.68, -19.2, 18.9, 15.46, 19.77, -12.3, 11.8, c.tile);
  }
  if (kind === 'consulate') {
    roofDeck(out, local.map(xz), 18.04, c.steps);
    hips(out, -30.12, -11.72, 9.94, 18.61, 18.13, 20.22, 12.1, 16.4, tune(c.tile, 0.98));
  }
  if (kind === 'low') {
    roofDeck(out, local.map(xz), 4.32, c.steps);
    hips(out, -29.92, -3.49, -19.45, -11.15, 4.4, 6.28, -17.65, -12.84, tune(c.tile, 0.93));
  }
  if (kind === 'tower') roofDeck(out, local.map(xz), 22.985, c.steps);
}
function banner(out, level) {
  const x = -6.54,
    z = 14.51,
    top = 27.05;
  beam(out, 'iron', P(x, 23.01, z), P(x, top + 0.09, z), 0.069, 0.069, c.iron);
  const rows = [c.gilt, c.red, c.gilt, c.red, c.gilt, c.red, c.gilt, c.red, c.gilt];
  const N = level === 0 ? 1 : 4;
  const flag = (u, y) => P(x + u, top + y - 0.23 * u, z + 0.17 * Math.sin(u * 2.7));
  for (let j = 0; j < N; j++) {
    const s = 0.37 + (1.68 * j) / N,
      t = 0.37 + (1.68 * (j + 1)) / N;
    for (let k = 0; k < rows.length; k++) {
      const a = (-1.02 * k) / rows.length,
        b = (-1.02 * (k + 1)) / rows.length;
      quad4(out, 'cloth', flag(s, b), flag(t, b), flag(t, a), flag(s, a), rows[k]);
    }
  }
  quad4(out, 'cloth', flag(0, -1.02), flag(0.37, -1.02), flag(0.37, 0), flag(0, 0), c.blue);
}
function model(out, level) {
  for (const kind of ['hall', 'tower', 'consulate', 'low']) main(out, kind, level);
  banner(out, level);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
