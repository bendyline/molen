import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.67 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
};
const C = {
  wall: rgb('bdb4a1'),
  base: rgb('9e9789'),
  trim: rgb('d0c5ae'),
  roof: rgb('858077'),
  glass: rgb('5b6668'),
  wood: rgb('635045'),
  shadow: rgb('877e6e'),
  light: rgb('dbceb2'),
};
const y = (h) => site.grade + h;
const faces = (r) => outwardRing(r).map((a, i, b) => wallFace(a, b[(i + 1) % b.length]));
const F = wallFace(...site.sea),
  entry = wallFace(...site.street);
function strip(out, slot, S, a, b, low, high, front, tint = C[slot]) {
  fbox(out, slot, S, a, b, y(low), y(high), -0.1, front, tint);
}
function window(
  out,
  S,
  u,
  h,
  w,
  k,
  level,
  { arch = false, door = false, frame = false, d = 0.044 } = {},
) {
  const slot = door ? 'wood' : 'glass',
    tint = C[slot];
  if (level === 3 && frame) {
    opening(out, S, u, y(h), w, k, {
      head: arch ? 'round' : 'flat',
      d,
      frameSlot: 'trim',
      glassSlot: slot,
      frame: C.trim,
      glass: tint,
      frameWidth: 0.17,
      frameDepth: 0.17,
      mullions: door ? 0 : w > 2.2 ? 2 : 1,
      transoms: door ? 0 : 1,
      sill: !door,
    });
    return;
  }
  const P = (s, v, d0 = d) => S.P(u + s, y(h + v), d0),
    r = w * 0.5;
  if (arch) {
    const rise = k - r;
    const points = roundArch(r, level <= 1 ? 4 : 7).reverse();
    fan(out, slot, [P(-r, 0), P(r, 0), ...points.map(([x, z]) => P(x, rise + z))], tint);
  } else quad4(out, slot, P(-r, 0), P(r, 0), P(r, k), P(-r, k), tint);
  if (level >= 2 && !door) {
    const d1 = d + 0.03;
    quad4(
      out,
      'trim',
      P(-0.028, 0.08, d1),
      P(0.028, 0.08, d1),
      P(0.028, k - 0.22, d1),
      P(-0.028, k - 0.22, d1),
      C.shadow,
    );
    if (frame)
      fbox(
        out,
        'trim',
        S,
        u - r - 0.145,
        u + r + 0.145,
        y(h - 0.15),
        y(h - 0.02),
        d - 0.07,
        d + 0.11,
        C.trim,
      );
  }
}

function wallBands(out, S, level, baseLevel, sea = false) {
  const L = S.length;
  if (L < 1.1) return;
  const levels = sea
    ? [
        [-19.8, 0.67, 0.19],
        [-13.76, 0.45, 0.18],
        [-7.08, 0.61, 0.31],
        [-0.25, 0.67, 0.38],
        [5.72, 0.21, 0.17],
        [11.87, 0.36, 0.29],
        [17.48, 0.49, 0.45],
        [19.14, 0.34, 0.27],
      ]
    : [
        [0, 0.19, 0.12],
        [5.72, 0.23, 0.19],
        [11.87, 0.29, 0.23],
        [17.48, 0.46, 0.4],
        [19.14, 0.34, 0.24],
      ];
  for (const [h, k, d] of levels) if (h >= baseLevel) strip(out, 'trim', S, 0, L, h, h + k, d);
  if (level >= 1 && sea) {
    for (const h of [-19.1, -17.94, -16.79, -15.64, -12.72, -11.78, -10.77, -9.75, -8.8])
      strip(out, 'base', S, 0, L, h, h + 0.095, 0.071, C.shadow);
  }
}
function seaward(out, level) {
  const L = F.length;
  wallBands(out, F, level, -25, true);
  const n = level === 0 ? 13 : 17,
    space = L / n;
  for (let i = 0; i < n; i++) {
    const u = space * (i + 0.5),
      middle = i % 4 === 0,
      boundary = i === 0 || i === n - 1;
    if (level >= 1)
      for (const [h, w, k] of [
        [-16.85, 1.15, 2.36],
        [-12.82, 1.44, 3.48],
        [-5.98, 2.19, 4.05],
      ])
        window(out, F, u, h, w, k, level, { arch: h > -13, d: 0.038, frame: middle });
    for (const [h, w, k, arch] of [
      [0.99, 2.6, 3.98, true],
      [6.64, 2.28, 4.38, true],
      [12.89, 1.86, 3.24, false],
    ])
      window(out, F, u, h, w, k, level, { arch, frame: middle || boundary });
    if (level >= 1 && i > 0) {
      const q = i * space;
      strip(out, 'wall', F, q - 0.19, q + 0.19, 0.36, 17.39, 0.113);
      if (level >= 2) {
        strip(out, 'trim', F, q - 0.34, q + 0.34, 16.97, 17.29, 0.245);
        strip(out, 'trim', F, q - 0.3, q + 0.3, 0.54, 0.79, 0.208);
      }
    }
  }
  const endOffsets = [0, 31.72, 70.91, L - 2.25];
  for (const u of endOffsets) {
    const w = Math.min(2.58, L - u + 0.12);
    strip(out, 'base', F, u, u + w, -20.92, 17.25, 0.269);
    strip(out, 'trim', F, u - 0.115, u + w + 0.115, 17.22, 17.51, 0.438);
  }
  if (level >= 2)
    for (let i = 0; i < 48; i++) {
      const u = ((i + 0.55) * L) / 48;
      strip(out, 'trim', F, u - 0.19, u + 0.19, 17.78, 18.24, 0.243);
    }
}

function entrance(out, level) {
  const S = entry,
    L = S.length,
    u = L * 0.5;
  strip(out, 'wall', S, u - 8.58, u + 8.58, 0.33, 16.94, 0.24);
  window(out, S, u, 0.75, 3.91, 5.79, Math.max(level, 1), {
    arch: true,
    d: 0.29,
    door: true,
    frame: true,
  });
  window(out, S, u, 7.66, 5.43, 7.04, Math.max(level, 1), { arch: true, d: 0.29, frame: true });
  for (const [i, d] of [-7.08, -5.48, 5.48, 7.08].entries()) {
    const point = S.P(u + d, 0, 0.57),
      p = [point[0], point[2]];
    const radius = i === 0 || i === 3 ? 0.31 : 0.36;
    lathe(
      out,
      'trim',
      p,
      [
        [y(1.24), radius * 1.48, radius * 1.48],
        [y(1.53), radius, radius],
        [y(13.37), radius * 0.91, radius * 0.91],
        [y(13.86), radius * 1.41, radius * 1.41],
      ],
      level === 0 ? 4 : level === 1 ? 6 : 12,
      C.trim,
    );
    if (level >= 2) {
      strip(out, 'trim', S, u + d - 0.65, u + d + 0.65, 13.6, 14.02, 0.99, C.light);
      strip(out, 'trim', S, u + d - 0.61, u + d + 0.61, 1.14, 1.48, 0.91);
    }
  }
  for (const [h, k, d] of [
    [6.2, 0.33, 0.74],
    [14.02, 0.33, 0.99],
    [14.34, 0.15, 0.84],
    [16.48, 0.63, 0.93],
  ]) {
    strip(out, 'trim', S, u - 8.72, u + 8.72, h, h + k, d);
  }
  const steps = level === 0 ? 4 : 8;
  for (let i = 0; i < steps; i++) {
    const step = i / steps;
    fbox(
      out,
      'trim',
      S,
      u - 3.94 + step * 0.32,
      u + 3.94 - step * 0.32,
      y(-0.032),
      y((0.79 * (i + 1)) / steps),
      0.0,
      2.15 - step * 1.87,
      C.trim,
    );
  }
  if (level >= 2)
    for (const h of [4.09, 10.77])
      for (const d of [-10.18, 10.18])
        strip(out, 'trim', S, u + d - 0.82, u + d + 0.82, h, h + 0.32, 0.39);
}

function crown(out, mesh, level) {
  const r = site.outline;
  for (const { polygons, base } of site.bases)
    for (const [ring, ...holes] of polygons)
      extrude(mesh, 'base', ring, base, y(-5.21), C.base, { holes, top: false });
  extrude(mesh, 'wall', r, y(-5.25), y(19.3), C.wall, { topSlot: 'roof', topColor: C.roof });
  const b = [
    entry.P(5, 0, -0.25),
    entry.P(entry.length - 5, 0, -0.25),
    entry.P(entry.length - 5, 0, -4.1),
    entry.P(5, 0, -4.1),
  ].map(([x, , z]) => [x, z]);
  extrude(mesh, 'trim', b, y(19.17), y(20.44), C.trim, { topSlot: 'roof', topColor: C.roof });
  for (const s of faces(r)) {
    if (s.length < 1.2) continue;
    strip(out, 'trim', s, 0, s.length, 18.72, 19.3, 0.185);
    if (s.normal[0] * F.normal[0] + s.normal[1] * F.normal[1] > 0.94) continue;
    if (s.length > 14 && level > 0) {
      wallBands(out, s, level, 0);
      const n = Math.max(1, Math.round(s.length / (level === 1 ? 6.2 : 4.9)));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.52) * s.length) / n;
        if (
          Math.abs(s.origin[0] - entry.origin[0]) < 1 &&
          Math.abs(s.origin[1] - entry.origin[1]) < 1
        )
          continue;
        window(out, s, u, 1.86, 1.43, 2.98, level, { arch: true });
        window(out, s, u, 8.07, 1.4, 3.07, level);
        window(out, s, u, 13.1, 1.39, 2.85, level);
      }
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  crown(out, mesh, level);
  seaward(out, level);
  entrance(out, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
