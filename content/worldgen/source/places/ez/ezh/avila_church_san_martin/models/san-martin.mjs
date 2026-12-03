import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.97 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.94 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#d3d2ca', roughness: 0.75 },
};
const C = {
  granite: rgb('99958b'),
  graniteDark: rgb('7e7a72'),
  mortar: rgb('a49e88'),
  shell: rgb('b19b76'),
  plaster: rgb('cebb96'),
  dress: rgb('c4b89e'),
  brick: rgb('a67f5d'),
  arch: rgb('ba9067'),
  tile: rgb('9f644f'),
  oldTile: rgb('a2795a'),
  roofDark: rgb('776858'),
  window: rgb('4d514c'),
  wood: rgb('604c39'),
  brown: rgb('514236'),
  bell: rgb('5c594c'),
};
const {
  plan,
  axes: { u, v },
} = site;
const world = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const w = -14.95,
  n = -6.5,
  s = plan[3][1],
  base = -2.09;
const arches = [4, 6, 10, 16];
function tint(c, i, k = 0.069) {
  const f = 1 + k * ((Math.imul(i + 189, 0x3271bf9) >>> 17) / 16384 - 1);
  return c.map((x) => x * f);
}
function sheet(out, k, F, a, b, y0, y1, d, c) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, k, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function up(out, k, a, b, c, color) {
  const n = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, k, a, n > 0 ? c : b, n > 0 ? b : c, color);
}
function roof(out, slot, x0, x1, z0, z1, e, r, tier, c = C.tile) {
  const z = (z0 + z1) * 0.5;
  gableRoof(out, slot, [x0, z], [x1, z], z1 - z0, e, r, c, {
    overhang: 0.18,
    endSlot: 'stone',
    endColor: C.shell,
  });
  if (tier < 2) return;
  for (const k of [z0, z1]) {
    const n = Math.floor((x1 - x0) / (tier === 3 ? 0.48 : 1.1));
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) / n) * (x1 - x0);
      beam(out, slot, [x, e + 0.035, k], [x, r + 0.035, z], 0.054, 0.046, tint(c, i, 0.21));
    }
  }
}
function archedPanel(out, F, left, right, center, half, y, spring, top, depth, tier, opts = {}) {
  const {
    material = 'brick',
    col = C.brick,
    dress = 'brick',
    dc = C.arch,
    closed = false,
    point = true,
    detail = 1,
  } = opts;
  const rise = point ? half * 1.5 : half;
  const ring = point
    ? pointedArch(half, rise, Math.max(3, Math.floor(arches[tier] * 0.59)))
    : roundArch(half, arches[tier]);
  const P = ([x, z], d) => F.P(center + x, spring + z, d);
  sheet(out, material, F, left, center - half, y, top, 0, col);
  sheet(out, material, F, center + half, right, y, top, 0, col);
  if (!closed) {
    for (const [a, b] of [
      [left, center - half],
      [center + half, right],
    ]) {
      if (b - a < 0.004) continue;
      quad4(
        out,
        material,
        F.P(b, y, -depth),
        F.P(a, y, -depth),
        F.P(a, top, -depth),
        F.P(b, top, -depth),
        tint(col, 1, 0.055),
      );
    }
  }
  if (closed) {
    sheet(out, 'wood', F, center - half, center + half, y, spring, -depth, C.wood);
    fan(
      out,
      'wood',
      ring
        .slice()
        .reverse()
        .map((p) => P(p, -depth)),
      C.wood,
    );
  }
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1],
      b = ring[i];
    quad4(out, material, P(a, 0), P(b, 0), F.P(center + b[0], top), F.P(center + a[0], top), col);
    if (!closed)
      quad4(
        out,
        material,
        P(b, -depth),
        P(a, -depth),
        F.P(center + a[0], top, -depth),
        F.P(center + b[0], top, -depth),
        col,
      );
    if (tier || closed)
      quad4(out, dress, P(a, 0), P(a, -depth), P(b, -depth), P(b, 0), tint(dc, i, 0.12));
    for (let j = 0; j < detail; j++) {
      const width = half * 0.16,
        t = j * width,
        d = 0.025 + j * 0.027;
      const v = (p, w) => [p[0] * (1 + w / half), p[1] * (1 + w / rise)];
      quad4(
        out,
        dress,
        P(v(a, t), d),
        P(v(b, t), d),
        P(v(b, t + width * 0.94), d),
        P(v(a, t + width * 0.94), d),
        tint(dc, i + j * 81, 0.083),
      );
    }
  }
  if (tier || closed)
    for (const sign of [-1, 1]) {
      const q = center + sign * half;
      const p = [F.P(q, y, 0), F.P(q, spring, 0), F.P(q, spring, -depth), F.P(q, y, -depth)];
      quad4(out, dress, ...(sign > 0 ? p : p.reverse()), dc);
      if (tier >= 2)
        for (let j = 0; j < detail; j++) {
          const m = q + sign * (j + 0.5) * half * 0.16;
          fbox(
            out,
            dress,
            F,
            m - 0.038,
            m + 0.038,
            y,
            spring,
            -0.022,
            0.036 + j * 0.03,
            tint(dc, j, 0.1),
          );
        }
    }
}
function course(out, F, y, tier, c = C.arch) {
  if (!tier) return;
  fbox(out, 'brick', F, 0, F.length, y - 0.12, y, -0.015, 0.114, c);
  if (tier < 2) return;
  const n = Math.floor(F.length / (tier === 3 ? 0.27 : 0.43));
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * F.length) / n;
    fbox(out, 'brick', F, t - 0.042, t + 0.042, y - 0.29, y - 0.07, 0.01, 0.105, tint(c, i, 0.15));
  }
}
function lowChurch(out, tier) {
  const join = 5.3,
    e = 6.37,
    naveTop = 5.33,
    peak = 7.64;
  abox(out, 'stone', [w + 0.008, base, n], [join, naveTop, s - 0.42], C.shell, { bottom: false });
  const front = wallFace([w, s], [join, s]),
    m = -6.17 - w,
    y = 0.24,
    head = 2.69;
  archedPanel(out, front, 0, front.length, m, 0.81, y, head, naveTop, 0.32, tier, {
    material: 'stucco',
    col: C.plaster,
    dress: 'cut',
    dc: C.dress,
    closed: true,
    point: false,
    detail: tier ? 2 : 1,
  });
  sheet(out, 'stone', front, 0, front.length, base, y, 0, C.graniteDark);
  if (tier >= 1) fbox(out, 'stone', front, m - 0.99, m + 1.0, base, y, -0.038, 0.32, C.granite);
  if (tier >= 2) {
    for (const q of [-0.3, 0, 0.3])
      fbox(out, 'wood', front, m + q - 0.021, m + q + 0.021, 0.25, 2.89, -0.315, -0.282, C.brown);
    for (const h of [0.93, 1.48, 2.15])
      fbox(out, 'wood', front, m - 0.78, m + 0.78, h - 0.028, h + 0.028, -0.313, -0.272, C.brown);
    for (const x of [-9.2, -0.7, 2.15]) {
      const F = wallFace([join, n], [w, n]);
      if (x < 2)
        opening(out, F, join - x, 2.47, 0.49, 1.18, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'cut',
          d: 0.032,
          glass: C.window,
          frame: C.dress,
          frameWidth: 0.1,
        });
    }
  }
  roof(out, 'clay', w, join + 0.04, n, s, naveTop, peak, tier, C.tile);
  const eastRing = outwardRing([
    plan[17],
    plan[18],
    plan[19],
    plan[20],
    plan[21],
    plan[22],
    plan[23],
    plan[24],
    plan[25],
    [5.31, 3.63],
    [4.83, 6.52],
    [3.16, 6.43],
  ]);
  extrude(out, 'stone', eastRing, base, e, C.shell, { top: false });
  const rr = outwardRing([
    [3.1, -7.66],
    [13.94, -8.22],
    [14.7, 3.15],
    [3.17, 6.57],
  ]);
  const center = [9.21, e + 2.23, -1.15];
  for (const [i, a] of rr.entries()) {
    const b = rr[(i + 1) % rr.length];
    up(out, 'clay', [a[0], e, a[1]], [b[0], e, b[1]], center, tint(C.tile, i, 0.13));
    const F = wallFace(a, b);
    if (tier >= 1 && (i === 1 || i === 2))
      opening(out, F, F.length * 0.52, 2.46, 0.61, 2.05, {
        head: 'pointed',
        glassSlot: 'glass',
        frameSlot: 'cut',
        glass: C.window,
        frame: C.dress,
        frameWidth: 0.12,
        d: 0.034,
      });
  }
  for (const i of [6, 10, 14, 20]) {
    const a = plan[i],
      b = plan[i + 1];
    const q = Math.min(a[0], b[0]),
      r = Math.max(a[0], b[0]) + 0.004,
      z = Math.min(a[1], b[1]);
    abox(out, 'stone', [q, base, z], [r, 4.94, z + 0.98], C.granite, { bottom: false });
  }
}
function bellTower(out, tier) {
  const x = 5.33,
    X = 11.43,
    z = 3.6,
    Z = 9.12,
    low = 10.28,
    mid = 17.26,
    h = 21.99;
  const foot = outwardRing([
    [x, z],
    [X, z],
    [X, Z],
    [x, Z + 0.48],
  ]);
  extrude(out, 'stone', foot, base, low, C.granite, { top: false });
  const upper = outwardRing([
    [x + 0.13, z + 0.08],
    [X - 0.08, z + 0.08],
    [X - 0.08, Z - 0.02],
    [x + 0.13, Z + 0.38],
  ]);
  for (const [i, a] of upper.entries()) {
    const b = upper[(i + 1) % upper.length],
      F = wallFace(a, b),
      l = F.length;
    const detail = tier === 0 ? 1 : tier === 1 ? 2 : tier === 2 ? 4 : 5,
      m = l * 0.5;
    sheet(out, 'brick', F, 0, l, low, 11.33, 0, C.brick);
    archedPanel(out, F, 0, l, m, 0.75, 11.33, 14.98, mid, 0.55, tier, { detail });
    course(out, F, low + 0.17, tier);
    course(out, F, mid + 0.025, tier);
    sheet(out, 'brick', F, 0, l, mid - 0.003, mid + 0.087, 0, C.brick);
    for (let j = 0; j < 2; j++) {
      const half = l / 2;
      archedPanel(
        out,
        F,
        half * j,
        half * (j + 1),
        half * (j + 0.5),
        0.447,
        mid + 0.08,
        20.05,
        h,
        0.47,
        tier,
        { detail: tier < 2 ? 1 : 3 },
      );
    }
    course(out, F, h, tier);
    if (tier >= 1) {
      for (const edge of [l * 0.13, l * 0.86]) {
        fbox(out, 'brick', F, edge - 0.048, edge + 0.048, 10.93, 16.94, 0.001, 0.064, C.arch);
        fbox(out, 'brick', F, edge - 0.042, edge + 0.042, 17.49, h - 0.12, 0.001, 0.058, C.arch);
      }
      if (tier >= 2) {
        const body = wallFace(foot[i], foot[(i + 1) % foot.length]);
        for (const [f, y] of [
          [0.52, 3.9],
          [0.56, 5.5],
        ]) {
          sheet(
            out,
            'glass',
            body,
            body.length * f - 0.061,
            body.length * f + 0.061,
            y,
            y + 0.26,
            0.029,
            C.window,
          );
        }
      }
    }
  }
  const r = [(x + X) * 0.5, h + 0.26, (z + Z) * 0.5];
  const e = [
    [x - 0.07, h, z - 0.07],
    [X + 0.07, h, z - 0.07],
    [X + 0.07, h, Z + 0.07],
    [x - 0.07, h, Z + 0.48],
  ];
  for (let i = 0; i < 4; i++) up(out, 'clay', e[i], e[(i + 1) % 4], r, C.roofDark);
  for (const y of [11.31, 17.28, 21.965]) {
    abox(out, 'wood', [x + 0.135, y - 0.093, z + 0.091], [X - 0.086, y, Z - 0.031], C.brown);
  }
  if (tier >= 1) {
    for (const [j, c] of [
      [0, [8.4, 6.3]],
      [1, [8.53, 4.9]],
    ]) {
      const a = j === 0 ? 0.55 : 0.4;
      lathe(
        out,
        'bell',
        c,
        [
          [12.56, a, a],
          [12.76, a * 0.97, a * 0.97],
          [13.02, a * 0.63, a * 0.63],
          [13.7, a * 0.51, a * 0.51],
          [13.83, a * 0.33, a * 0.33],
        ],
        tier === 3 ? 14 : 8,
        C.bell,
        { capBottom: true },
      );
      beam(out, 'wood', [c[0] - 1.25, 13.92, c[1]], [c[0] + 1.25, 13.92, c[1]], 0.19, 0.22, C.wood);
    }
  }
}
function blockSurface(out, k, ref, p, n, uv, col, tier) {
  const [a, b, c, d] = p,
    h = d[1] - a[1],
    w = Math.hypot(b[2] - a[2], b[0] - a[0]);
  const emit = (q, t) => out.addQuad(k, ref, q.map(world), world(n), uv, t);
  if (
    tier < 2 ||
    k !== 'stone' ||
    h < 0.6 ||
    w < 1.07 ||
    Math.abs(n[1]) > 0.002 ||
    Math.abs(a[1] - b[1]) > 0.002 ||
    Math.abs(c[1] - d[1]) > 0.002
  ) {
    emit(p, col);
    return;
  }
  emit(p, C.mortar);
  const rows = Math.max(1, Math.round(h / (tier === 3 ? 0.42 : 0.76))),
    height = h / rows,
    unit = tier === 3 ? 0.72 : 1.2;
  const point = (x, y) => [
    a[0] + ((b[0] - a[0]) * x) / w + n[0] * 0.0016,
    y,
    a[2] + ((b[2] - a[2]) * x) / w + n[2] * 0.0016,
  ];
  for (let j = 0; j < rows; j++) {
    const y0 = a[1] + j * height + 0.018,
      y1 = a[1] + (j + 1) * height - 0.018,
      phase = (j % 2) * unit * 0.49,
      seed = Math.round(a[0] * 13 + a[2] * 35 + a[1] * 19) + j * 138;
    const ext = (i) => 0.107 * ((Math.imul(seed + i + 771, 0x4a2e1b7) >>> 17) / 16384 - 1);
    for (let i = -1; i * unit + phase < w; i++) {
      const x0 = Math.max(0.012, i * unit + phase + ext(i) + 0.018),
        x1 = Math.min(w - 0.012, (i + 1) * unit + phase + ext(i + 1) - 0.018);
      if (x1 - x0 < 0.045) continue;
      const r = (Math.imul(seed + i + 352, 0x29b5f99) >>> 19) % 26;
      const tone = r < 4 ? C.graniteDark : r < 11 ? C.granite : col;
      emit(
        [point(x0, y0), point(x1, y0), point(x1, y1), point(x0, y1)],
        tint(tone, i + seed, 0.118),
      );
    }
  }
}
function build(out, tier) {
  const o = {
    addQuad: (k, r, p, n, uv, c) => blockSurface(out, k, r, p, n, uv, c, tier),
    addTriangle: (k, r, p, n, uv, c) => out.addTriangle(k, r, p.map(world), world(n), uv, c),
    addConvexPolygon: (k, r, p, n, uv, c) =>
      out.addConvexPolygon(k, r, p.map(world), world(n), uv, c),
  };
  lowChurch(o, tier);
  bellTower(o, tier);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
