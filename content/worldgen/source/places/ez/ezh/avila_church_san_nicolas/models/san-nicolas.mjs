import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  grey: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  carving: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.91 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#dcdcd7', roughness: 0.76 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.81 },
};
const C = {
  gold: rgb('c7a778'),
  cream: rgb('ccaf88'),
  grey: rgb('9e9c94'),
  greyDark: rgb('8d8a80'),
  peach: rgb('b99975'),
  mortar: rgb('bca68e'),
  radiant: rgb('d1bd9b'),
  cut: rgb('c5b396'),
  wood: rgb('73503b'),
  darkWood: rgb('564338'),
  nimbus: rgb('53565b'),
  iron: rgb('4b4e47'),
  tile: rgb('a56d50'),
  shadeTile: rgb('985e47'),
  slate: rgb('6b6863'),
  terracotta: rgb('b8815c'),
};
const {
  plan,
  axes: { u, v },
} = site;
const world = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const w = plan[11][0],
  n = plan[12][1],
  s = plan[11][1],
  e = 12.1,
  base = -2.5;
const detailSteps = [4, 6, 10, 16];
function tint(color, i, a = 0.065) {
  const f = 1 + a * ((Math.imul(i + 461, 0x3f27d21) >>> 17) / 16384 - 1);
  return color.map((c) => c * f);
}
function up(out, slot, a, b, c, col) {
  const turn = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, slot, a, turn > 0 ? c : b, turn > 0 ? b : c, col);
}
function facadePatch(out, slot, F, a, b, y0, y1, d, c) {
  if (b <= a + 0.003 || y1 <= y0 + 0.003) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function light(out, F, m, y, r, tier) {
  const steps = [10, 16, 26, 36][tier],
    P = (a, h, d) => F.P(m + h * Math.cos(a), y + h * Math.sin(a), d);
  fan(
    out,
    'glass',
    Array.from({ length: steps }, (_, i) => P((i * 2 * Math.PI) / steps, r, 0.038)),
    C.nimbus,
  );
  for (let i = 0; i < steps; i++) {
    const a = (i * 2 * Math.PI) / steps,
      b = ((i + 1) * 2 * Math.PI) / steps;
    quad4(
      out,
      'carving',
      P(a, r, 0.074),
      P(b, r, 0.074),
      P(b, r + 0.14, 0.074),
      P(a, r + 0.14, 0.074),
      tint(C.cut, i),
    );
  }
  if (tier >= 2) {
    for (let i = -2; i <= 2; i++) {
      const x = i * r * 0.36,
        h = Math.sqrt(r * r - x * x);
      beam(out, 'iron', F.P(m + x, y - h, 0.061), F.P(m + x, y + h, 0.061), 0.038, 0.042, C.iron);
      beam(out, 'iron', F.P(m - h, y + x, 0.064), F.P(m + h, y + x, 0.064), 0.035, 0.038, C.iron);
    }
  }
}
function sill(out, F, c, y, tier, larger) {
  const steps = larger ? [y] : [y, y - 0.151, y - 0.304, y - 0.46];
  for (const [i, h] of steps.entries()) {
    const a = 1.22 + i * 0.11,
      z = 0.26 + i * 0.218;
    fbox(out, 'grey', F, c - a, c + a, base, h, -0.065 + i * 0.204, z, C.grey, { bottom: false });
  }
  if (tier >= 2)
    fbox(out, 'grey', F, c - 1.32, c + 1.32, y - 0.12, y + 0.014, -0.08, 0.258, C.greyDark);
}
function portal(out, F, c, y, height, tier, main, top = 8.11) {
  const half = main ? 0.93 : 0.84,
    head = y + height - half,
    r = roundArch(half, detailSteps[tier]);
  const p = ([x, z], d) => F.P(c + x, head + z, d),
    depth = main ? 0.36 : 0.3;
  for (const side of [
    [0, c - half],
    [c + half, F.length],
  ])
    facadePatch(out, 'stone', F, side[0], side[1], base, top, 0, C.gold);
  facadePatch(out, 'stone', F, c - half, c + half, base, y, 0, C.gold);
  facadePatch(out, 'timber', F, c - half, c + half, y, head, -depth, C.wood);
  fan(
    out,
    'timber',
    r
      .slice()
      .reverse()
      .map((q) => p(q, -depth)),
    C.wood,
  );
  const bands = main ? [1, 3, 4, 5][tier] : [1, 1, 2, 3][tier],
    band = 0.153;
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1],
      b = r[i];
    quad4(out, 'stone', p(a, 0), p(b, 0), F.P(c + b[0], top), F.P(c + a[0], top), C.gold);
    quad4(out, 'carving', p(a, 0), p(a, -depth), p(b, -depth), p(b, 0), tint(C.cut, i));
    for (let j = 0; j < bands; j++) {
      const d = 0.02 + j * 0.024,
        k = j * band;
      const shift = (q, t) => q.map((x) => x * (1 + t / half));
      quad4(
        out,
        'carving',
        p(shift(a, k), d),
        p(shift(b, k), d),
        p(shift(b, k + band * 0.91), d),
        p(shift(a, k + band * 0.91), d),
        tint(C.radiant, j * 21 + i, 0.081),
      );
      if (main && tier >= 2)
        beam(
          out,
          'carving',
          p(shift(a, k + 0.04), d + 0.032),
          p(shift(b, k + 0.04), d + 0.032),
          0.043,
          0.051,
          tint(C.cut, i + j * 41, 0.1),
        );
    }
  }
  for (const sign of [-1, 1]) {
    const x = c + sign * half;
    const jamb = [F.P(x, y, 0), F.P(x, head, 0), F.P(x, head, -depth), F.P(x, y, -depth)];
    quad4(out, 'carving', ...(sign > 0 ? jamb : jamb.reverse()), C.grey);
    if (tier >= 1) {
      fbox(out, 'carving', F, x - 0.12, x + 0.12, head - 0.15, head + 0.058, -0.043, 0.095, C.cut);
      fbox(out, 'grey', F, x - 0.11, x + 0.11, y, head - 0.14, -0.04, 0.062, C.grey);
    }
    if (main && tier >= 2)
      for (let j = 0; j < 3; j++) {
        const p0 = F.P(x + sign * (0.14 + j * 0.141), 0, 0.071 + j * 0.026);
        const r = 0.064;
        lathe(
          out,
          'carving',
          [p0[0], p0[2]],
          [
            [y, 0.097, 0.097],
            [y + 0.205, 0.092, 0.092],
            [y + 0.265, r, r],
            [head - 0.21, r, r],
            [head - 0.1, 0.105, 0.105],
            [head, 0.108, 0.108],
          ],
          tier === 3 ? 10 : 6,
          C.cut,
        );
      }
  }
  if (tier >= 2) {
    for (let i = 1; i < 8; i++) {
      const x = c + (half * (i - 4)) / 4,
        dim = i === 4 ? 0.02 : 0.011,
        z0 = head + Math.sqrt(half * half - Math.pow(x - c, 2)) - 0.04;
      fbox(
        out,
        'timber',
        F,
        x - dim,
        x + dim,
        y + 0.038,
        z0,
        -depth + 0.007,
        -depth + 0.024,
        tint(C.darkWood, i),
      );
    }
    fbox(
      out,
      'timber',
      F,
      c - half + 0.04,
      c + half - 0.04,
      head - 0.12,
      head - 0.055,
      -depth + 0.012,
      -depth + 0.032,
      C.darkWood,
    );
    fbox(
      out,
      'iron',
      F,
      c + 0.094,
      c + 0.164,
      y + 1.1,
      y + 1.23,
      -depth + 0.02,
      -depth + 0.054,
      C.iron,
    );
  }
  sill(out, F, c, y, tier, main);
}
function roofTexture(out, a, b, d, c, tier) {
  if (tier < 2) return;
  const steps = Math.floor(Math.hypot(a[0] - b[0], a[2] - b[2]) / (tier === 3 ? 0.48 : 1.34));
  for (let i = 0; i < steps; i++) {
    const f = (i + 0.45) / steps,
      p = a.map((j, k) => j + f * (b[k] - j) + (k === 1 ? 0.027 : 0)),
      q = d.map((j, k) => j + f * (c[k] - j) + (k === 1 ? 0.027 : 0));
    beam(out, 'clay', p, q, 0.051, 0.046, tint(C.terracotta, i, 0.18));
  }
}
function tileGable(out, x0, x1, z0, z1, h, r, tier) {
  const z = (z0 + z1) * 0.5,
    c = C.tile;
  gableRoof(out, 'clay', [x0, z], [x1, z], z1 - z0, h, r, c, {
    overhang: 0.21,
    endSlot: 'stone',
    endColor: C.gold,
  });
  for (const k of [z0, z1]) roofTexture(out, [x0, h, k], [x1, h, k], [x0, r, z], [x1, r, z], tier);
}
function cornice(out, F, y, tier) {
  if (!tier) return;
  fbox(out, 'carving', F, 0, F.length, y - 0.13, y, -0.053, 0.095, C.cut);
  if (tier < 2) return;
  const count = Math.floor(F.length / (tier === 3 ? 0.51 : 1.0));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * F.length) / count;
    fbox(
      out,
      'carving',
      F,
      u - 0.062,
      u + 0.062,
      y - 0.3,
      y - 0.1,
      0,
      0.117,
      tint(C.cut, i, 0.107),
    );
  }
}
function church(out, tier) {
  // The thick side facades keep the two recessed doors in front of the closed core.
  abox(out, 'stone', [w + 0.025, base, n + 0.47], [e, 8.1, s - 0.42], C.gold, { bottom: false });
  const nF = wallFace([e, n], [w, n]),
    sF = wallFace([w, s], [e, s]);
  portal(out, nF, e + 4.62, 0.666, 3.454, tier, true);
  portal(out, sF, -5.43 - w, -0.51, 3.03, tier, false);
  const west = wallFace([w, n], [w, s]);
  facadePatch(out, 'stone', west, 0, west.length, base, 8.11, 0, C.gold);
  for (const F of [nF, sF, west]) cornice(out, F, 8.13, tier);
  if (tier >= 1) light(out, sF, -5.43 - w, 5.75, 0.65, tier);
  tileGable(out, w, e, n, s, 8.16, 11.01, tier);
  const annex = outwardRing([plan[9], plan[8], plan[7], [12.09, 8.67], plan[10]]);
  extrude(out, 'stone', annex, base, 5.23, C.peach, { top: false });
  tileGable(out, 0.48, 12.13, 8.68, 12.01, 5.26, 6.29, tier);
  const east = wallFace([12.1, 12], [12.1, 4.005]);
  cornice(out, east, 5.23, tier);
  if (tier >= 1) {
    const x = 0.45;
    abox(out, 'grey', [x - 0.19, base, 8.68], [x + 0.58, 4.35, 12.12], C.grey, { bottom: false });
    fbox(out, 'grey', nF, 0, nF.length, base, 0.33, -0.047, 0.016, C.greyDark);
  }
}
function tower(out, tier) {
  const foot = [plan[13], plan[14], plan[15], plan[0]],
    h = 19.66;
  const baseRing = outwardRing(foot);
  extrude(out, 'stone', baseRing, base, h, C.cream, { top: false });
  for (const [i, a] of baseRing.entries()) {
    const b = baseRing[(i + 1) % baseRing.length],
      F = wallFace(a, b);
    if (tier >= 1) fbox(out, 'grey', F, 0, F.length, base, 0.69, -0.04, 0.017, C.greyDark);
    if (tier >= 2) {
      for (const [x, y] of [
        [0.27, 6.4],
        [0.58, 12.95],
        [0.64, 17.06],
      ]) {
        if (i === 1 && y > 16.5) continue;
        facadePatch(
          out,
          'glass',
          F,
          F.length * x - 0.053,
          F.length * x + 0.053,
          y,
          y + 0.21,
          0.038,
          C.iron,
        );
      }
      cornice(out, F, h + 0.014, tier);
    }
  }
  const x0 = 6.0,
    x1 = 12.44,
    z0 = -11.55,
    z1 = -4.69;
  const a = [x0, h, z0],
    b = [x1, h, z0],
    c = [x1, h, z1],
    d = [x0, h, z1],
    r = [(x0 + x1) * 0.5, h + 0.44, (z0 + z1) * 0.5];
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ])
    up(out, 'slate', p, q, r, C.slate);
}
function apse(out, tier) {
  const foot = outwardRing([...plan.slice(0, 8), [11.99, -4.72]]),
    h = 7.63,
    roof = [12.04, 8.86, -0.52];
  extrude(out, 'stone', foot, base, h, C.cream, { top: false });
  for (const [i, a] of foot.entries()) {
    const b = foot[(i + 1) % foot.length],
      F = wallFace(a, b);
    up(out, 'clay', [a[0], h, a[1]], [b[0], h, b[1]], roof, tint(C.tile, i, 0.15));
    if (!tier || Math.min(a[0], b[0]) < 12.31) continue;
    fbox(out, 'grey', F, 0, F.length, base, 0.47, -0.038, 0.022, C.greyDark);
    cornice(out, F, h + 0.015, tier);
    if (tier >= 2 && F.length > 1.5) {
      const p = F.P(F.length * 0.53, 0, 0.078);
      lathe(
        out,
        'carving',
        [p[0], p[2]],
        [
          [0.45, 0.1, 0.1],
          [0.69, 0.074, 0.074],
          [h - 0.52, 0.074, 0.074],
          [h - 0.25, 0.099, 0.099],
        ],
        tier === 3 ? 8 : 5,
        C.cut,
      );
    }
  }
}
function stonePanel(out, k, ref, p, n, uv, col, tier) {
  const [a, b, c, d] = p,
    h = d[1] - a[1],
    w = Math.hypot(b[2] - a[2], b[0] - a[0]);
  const emit = (q, t) => out.addQuad(k, ref, q.map(world), world(n), uv, t);
  if (
    tier < 2 ||
    k !== 'stone' ||
    h < 0.62 ||
    w < 1.1 ||
    Math.abs(n[1]) > 0.002 ||
    Math.abs(a[1] - b[1]) > 0.002 ||
    Math.abs(c[1] - d[1]) > 0.002
  ) {
    emit(p, col);
    return;
  }
  emit(p, C.mortar);
  const rows = Math.max(1, Math.round(h / (tier === 3 ? 0.47 : 0.74))),
    step = h / rows,
    unit = tier === 3 ? 0.72 : 1.26;
  const pos = (x, y) => [
    a[0] + ((b[0] - a[0]) * x) / w + n[0] * 0.00155,
    y,
    a[2] + ((b[2] - a[2]) * x) / w + n[2] * 0.00155,
  ];
  for (let j = 0; j < rows; j++) {
    const y0 = a[1] + j * step + 0.011,
      y1 = a[1] + (j + 1) * step - 0.011,
      offset = (j % 2) * unit * 0.49;
    const seed = Math.round(a[0] * 5 + a[2] * 11 + a[1] * 23) + j * 191;
    const spread = (i) => 0.12 * ((Math.imul(seed + i + 109, 0x9d6253b) >>> 17) / 16384 - 1);
    for (let i = -1; i * unit + offset < w; i++) {
      const l = Math.max(0.011, i * unit + offset + spread(i) + 0.011),
        r = Math.min(w - 0.011, (i + 1) * unit + offset + spread(i + 1) - 0.011);
      if (r - l < 0.038) continue;
      const band = (Math.imul(seed + i + 614, 0x17ff0b5) >>> 18) % 37;
      const stoneColor =
        y1 < 0.47
          ? C.grey
          : band < 3
            ? C.grey.map((v, j) => v * 0.42 + col[j] * 0.58)
            : band < 8
              ? C.peach.map((v, j) => v * 0.52 + col[j] * 0.48)
              : col;
      emit([pos(l, y0), pos(r, y0), pos(r, y1), pos(l, y1)], tint(stoneColor, i + seed, 0.1));
    }
  }
}
function build(out, tier) {
  const o = {
    addQuad: (k, r, p, n, uv, c) => stonePanel(out, k, r, p, n, uv, c, tier),
    addTriangle: (k, r, p, n, uv, c) => out.addTriangle(k, r, p.map(world), world(n), uv, c),
    addConvexPolygon: (k, r, p, n, uv, c) =>
      out.addConvexPolygon(k, r, p.map(world), world(n), uv, c),
  };
  church(o, tier);
  apse(o, tier);
  tower(o, tier);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
