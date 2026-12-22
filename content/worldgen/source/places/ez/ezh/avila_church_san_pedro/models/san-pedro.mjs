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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  pane: { slot: 'window', localRef: 'palette:#dcdcd7', roughness: 0.73 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75 },
};
const C = {
  ashlar: rgb('bda487'),
  pink: rgb('c4a688'),
  pale: rgb('c6b69d'),
  light: rgb('d5c6a9'),
  gray: rgb('b0a99c'),
  grayDark: rgb('8f8d86'),
  join: rgb('b7a08b'),
  dark: rgb('665b4d'),
  rosette: rgb('d6ccb8'),
  orange: rgb('9c664f'),
  warm: rgb('ad7053'),
  wood: rgb('664134'),
  under: rgb('4d3228'),
  surround: rgb('af9a84'),
  glass: rgb('4a5159'),
  amber: rgb('60584d'),
  bell: rgb('565347'),
};
const {
  plan,
  axes: { u, v },
} = site;
const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const crossCenter = -0.58;
const frontX = plan[30][0],
  north = plan[29][1],
  south = plan[31][1];
const floor = 0.31,
  base = -3.66;
const archSteps = [4, 5, 9, 13];

function tint(c, i, s = 0.045) {
  const hard = (Math.imul(i + 271, 0x2c1a4d7) >>> 15) / 65536 - 1;
  return c.map((y) => y * (1 + hard * s));
}
function span(out, slot, F, a, b, y0, y1, d, color) {
  if (b - a < 0.002 || y1 - y0 < 0.002) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function upTri(out, slot, a, b, c, color) {
  const turn = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, slot, a, turn > 0 ? c : b, turn > 0 ? b : c, color);
}
function roof(out, x0, x1, z0, z1, y0, y1, tier, across = false, hip = false, color = C.orange) {
  if (!hip) {
    const width = across ? x1 - x0 : z1 - z0,
      c = across ? (x0 + x1) / 2 : (z0 + z1) / 2;
    gableRoof(
      out,
      'clay',
      across ? [c, z0] : [x0, c],
      across ? [c, z1] : [x1, c],
      width,
      y0,
      y1,
      color,
      { overhang: 0.2, endSlot: 'ashlar', endColor: C.ashlar },
    );
    return;
  }
  const z = (z0 + z1) / 2,
    x = x1 - x0;
  const a = [x0 - 0.2, y0, z0 - 0.2],
    b = [x1 + 0.2, y0, z0 - 0.2],
    c = [x1 + 0.2, y0, z1 + 0.2],
    d = [x0 - 0.2, y0, z1 + 0.2];
  const m = [x0 + x * 0.275, y1, z],
    n = [x1 - x * 0.275, y1, z];
  for (const [p, q, r] of [
    [a, b, n],
    [a, n, m],
    [b, c, n],
    [c, d, m],
    [c, m, n],
    [d, a, m],
  ])
    upTri(out, 'clay', p, q, r, color);
  if (tier >= 2) beam(out, 'clay', m, n, 0.11, 0.1, C.warm);
}
function stringCourse(out, F, y, tier, deckColor = C.pale) {
  if (!tier) return;
  fbox(out, 'dress', F, 0, F.length, y - 0.13, y, -0.04, 0.104, deckColor);
  if (tier < 2) return;
  const counts = Math.ceil(F.length / (tier === 3 ? 0.74 : 1.36));
  for (let i = 0; i < counts; i++) {
    const u = (F.length * (i + 0.5)) / counts;
    fbox(
      out,
      'dress',
      F,
      u - 0.09,
      u + 0.09,
      y - 0.25,
      y - 0.12,
      0,
      0.087,
      tint(deckColor, i, 0.08),
    );
  }
}
function arches(out, F, center, half, low, spring, top, wallLength, depth, tier, hasDoor) {
  const P = ([x, y], d = 0) => F.P(center + x, spring + y, d),
    r = roundArch(half, archSteps[tier]);
  const cap = (p, d) => F.P(center + p[0], top, d);
  span(out, 'ashlar', F, 0, center - half, low, top, 0, C.ashlar);
  span(out, 'ashlar', F, center + half, wallLength, low, top, 0, C.ashlar);
  const ringWidth = hasDoor ? (tier >= 2 ? 0.26 : 0.39) : 0.18;
  if (hasDoor) {
    span(out, 'wood', F, center - half, center + half, low, spring, -depth, C.wood);
    fan(
      out,
      'wood',
      r
        .slice()
        .reverse()
        .map((p) => P(p, -depth)),
      C.wood,
    );
  }
  for (let i = 1; i < r.length; i++) {
    const p = r[i - 1],
      q = r[i];
    quad4(out, 'ashlar', P(p), P(q), cap(q, 0), cap(p, 0), C.ashlar);
    if (tier || hasDoor)
      quad4(out, 'dress', P(p), P(p, -depth), P(q, -depth), P(q), tint(C.surround, i));
    if (!tier && !hasDoor) continue;
    const count = hasDoor ? [1, 2, 4, 6][tier] : 1;
    for (let j = 0; j < count; j++) {
      const s = ringWidth * j,
        d = 0.018 + j * 0.04;
      const inner = (a, n) => [a[0] * (1 + n / half), a[1] * (1 + n / half)];
      quad4(
        out,
        'dress',
        P(inner(p, s), d),
        P(inner(q, s), d),
        P(inner(q, s + ringWidth * 0.95), d),
        P(inner(p, s + ringWidth * 0.95), d),
        tint(C.pale, i + j * 13, 0.085),
      );
    }
  }
  if (hasDoor && tier >= 2) {
    const orders = tier === 3 ? 6 : 4;
    for (let j = 0; j < orders; j++) {
      const r0 = half + ringWidth * (j + 0.2),
        y = spring + 0.024 * j,
        d = 0.065 + j * 0.041;
      const points = roundArch(r0, archSteps[tier]);
      for (let k = 1; k < points.length; k++) {
        const [a, b] = points[k - 1],
          [c, h] = points[k];
        beam(
          out,
          'dress',
          F.P(center + a, y + b, d),
          F.P(center + c, y + h, d),
          0.07,
          0.067,
          tint(C.pale, j * 61 + k, 0.051),
        );
      }
    }
    fbox(
      out,
      'wood',
      F,
      center - 0.028,
      center + 0.028,
      low + 0.025,
      spring + half - 0.07,
      -depth + 0.014,
      -depth + 0.047,
      C.under,
      { bottom: true },
    );
  }
  for (const sign of [-1, 1]) {
    const side = center + sign * half;
    const q = [
      F.P(side, low, 0),
      F.P(side, spring, 0),
      F.P(side, spring, -depth),
      F.P(side, low, -depth),
    ];
    quad4(out, 'dress', ...(sign > 0 ? q : q.reverse()), C.surround);
  }
}
function pane(out, F, center, start, width, height, tier, color = C.glass) {
  const half = width / 2,
    h = start + height - half;
  const head = roundArch(half, [3, 3, 5, 8][tier]);
  const path = [[-half, start], ...head.map(([x, y]) => [x, h + y]), [half, start]];
  fan(
    out,
    'pane',
    path
      .slice()
      .reverse()
      .map(([x, y]) => F.P(center + x, y, 0.036)),
    color,
  );
  for (let i = 1; i < path.length; i++) {
    const [x, a] = path[i - 1],
      [z, b] = path[i],
      l = Math.hypot(z - x, b - a),
      du = (-(b - a) * 0.093) / l,
      dy = ((z - x) * 0.093) / l;
    quad4(
      out,
      'dress',
      F.P(center + x, a, 0.051),
      F.P(center + z, b, 0.051),
      F.P(center + z + du, b + dy, 0.051),
      F.P(center + x + du, a + dy, 0.051),
      tint(C.pale, i),
    );
  }
  if (tier >= 2)
    fbox(
      out,
      'dress',
      F,
      center - half - 0.12,
      center + half + 0.12,
      start - 0.12,
      start + 0.015,
      0,
      0.18,
      C.gray,
    );
}
function wheel(out, F, center, y, r, tier, spokes = 16) {
  const count = spokes === 16 ? [16, 24, 40, 64][tier] : [9, 10, 14, 24][tier];
  const P = (t, q, d) => F.P(center + q * Math.cos(t), y + q * Math.sin(t), d);
  const pts = Array.from({ length: count }, (_, i) => P((i * Math.PI * 2) / count, r, 0.036));
  fan(out, 'pane', pts, C.glass);
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count;
    quad4(
      out,
      'dress',
      P(a, r, 0.081),
      P(b, r, 0.081),
      P(b, r + 0.16, 0.081),
      P(a, r + 0.16, 0.081),
      C.rosette,
    );
    if (tier >= 2) {
      quad4(
        out,
        'dress',
        P(a, r + 0.22, 0.145),
        P(b, r + 0.22, 0.145),
        P(b, r + 0.35, 0.145),
        P(a, r + 0.35, 0.145),
        tint(C.pale, i, 0.09),
      );
      quad4(
        out,
        'dress',
        P(a, r + 0.16, 0.081),
        P(b, r + 0.16, 0.081),
        P(b, r + 0.16, 0.148),
        P(a, r + 0.16, 0.148),
        C.surround,
      );
    }
  }
  if (spokes < 16) return;
  const spokesComp = tier === 0 ? 8 : 16;
  for (let i = 0; i < spokesComp; i++) {
    const a = (i * Math.PI * 2) / spokesComp,
      delta = 0.027;
    quad4(
      out,
      'dress',
      P(a - delta * 2, r * 0.16, 0.11),
      P(a - delta, r * 0.96, 0.11),
      P(a + delta, r * 0.96, 0.11),
      P(a + delta * 2, r * 0.16, 0.11),
      C.rosette,
    );
    if (tier >= 2) {
      const end = P(a, r * 0.7, 0.087),
        left = P(a - 0.17, r * 0.88, 0.094),
        right = P(a + 0.17, r * 0.88, 0.094);
      beam(out, 'dress', end, left, 0.052, 0.071, C.rosette);
      beam(out, 'dress', end, right, 0.052, 0.071, C.rosette);
    }
  }
  fan(
    out,
    'dress',
    Array.from({ length: 16 }, (_, i) => P((i * Math.PI) / 8, r * 0.17, 0.127)),
    C.rosette,
  );
}
function pillar(out, x, z, y0, y1, width, tier) {
  abox(out, 'dress', [x - width, y0, z - width], [x + width, y1, z + width], C.gray);
  if (tier < 2) return;
  abox(
    out,
    'dress',
    [x - width - 0.16, y1 - 0.38, z - width - 0.16],
    [x + width + 0.16, y1 - 0.22, z + width + 0.16],
    C.light,
  );
  const c = [x, z];
  lathe(
    out,
    'dress',
    c,
    [
      [y1, 0.3, 0.3],
      [y1 + 0.68, 0.16, 0.16],
      [y1 + 0.95, 0.04, 0.04],
    ],
    tier === 3 ? 8 : 5,
    C.pale,
  );
}
function naveFront(out, tier) {
  const F = wallFace([frontX, north], [frontX, south]),
    mid = crossCenter - north,
    a = frontX + 0.98;
  const westLength = F.length;
  arches(out, F, mid, 2.35, floor, 4.64, 9.1, westLength, 0.93, tier, true);
  const boundaries = [0, mid - 5.53, mid + 5.53, westLength];
  const eaves = [12.35, 16.65, 12.35];
  for (let j = 0; j < 3; j++)
    span(
      out,
      'ashlar',
      F,
      boundaries[j],
      boundaries[j + 1],
      9.1,
      eaves[j],
      0,
      tint(C.pink, j, 0.06),
    );
  tri(out, 'ashlar', F.P(boundaries[1], 16.64), F.P(boundaries[2], 16.64), F.P(mid, 18.62), C.pink);
  for (const side of [-1, 1]) {
    const end = mid + side * 5.53,
      edge = mid + (side * westLength) / 2;
    tri(
      out,
      'ashlar',
      F.P(Math.min(end, edge), 12.34),
      F.P(Math.max(end, edge), 12.34),
      F.P(end, 15.12),
      C.pink,
    );
  }
  if (tier >= 1) {
    fbox(out, 'dress', F, mid - 5.38, mid + 5.38, 8.91, 9.11, -0.032, 0.152, C.surround);
    for (const offset of [-7.78, 7.78]) wheel(out, F, mid + offset, 11.78, 0.66, tier, 0);
  }
  wheel(out, F, mid, 12.6, 2.55, tier);
  for (const offset of [-5.47, 5.47]) {
    pillar(out, frontX - 0.012, crossCenter + offset, floor, 17.16, 0.31, tier);
  }
  if (tier >= 2) {
    const ornament = F.P(mid, 18.74, 0.04);
    beam(out, 'bronze', ornament, [ornament[0], 19.41, ornament[2]], 0.07, 0.08, C.bell);
    beam(
      out,
      'bronze',
      [ornament[0], 19.18, ornament[2] - 0.22],
      [ornament[0], 19.18, ornament[2] + 0.22],
      0.075,
      0.067,
      C.bell,
    );
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = mid + side * (2.43 + j * 0.223);
        fbox(
          out,
          'dress',
          F,
          x - 0.095,
          x + 0.095,
          floor + 0.17,
          4.61,
          -0.04,
          0.044 + j * 0.052,
          tint(C.pale, j + 7, 0.08),
        );
      }
      for (let k = 0; k < 6; k++) {
        const d = -0.908,
          y = floor + 0.3 + 0.58 * k;
        fbox(out, 'wood', F, mid - 2.27, mid + 2.27, y, y + 0.057, d, d + 0.025, tint(C.under, k));
      }
    }
  }
  const edge = frontX - 1.47;
  abox(out, 'granite', [frontX - 0.002, base, north], [a + 0.02, floor, south], C.gray);
  for (let j = 0; j < 5; j++) {
    const x = frontX - 0.24 - j * 0.255,
      y = floor - j * 0.169;
    abox(
      out,
      'granite',
      [x - 0.25, base, crossCenter - 2.85 - j * 0.09],
      [x + 0.015, y, crossCenter + 2.85 + j * 0.09],
      C.gray,
      { bottom: false },
    );
  }
  if (tier >= 1) {
    abox(out, 'granite', [edge, base, north], [frontX, 0.17, crossCenter - 3.3], C.grayDark, {
      bottom: false,
    });
    abox(out, 'granite', [edge, base, crossCenter + 3.3], [frontX, -0.06, south], C.grayDark, {
      bottom: false,
    });
  }
}
function body(out, tier) {
  const start = frontX + 0.96,
    end = 17.22,
    lo = -5.77,
    hi = 4.89;
  abox(out, 'ashlar', [start, base, north], [end, 10.7, south], C.ashlar, { bottom: false });
  abox(out, 'ashlar', [start, 10.7, lo], [end, 16.63, hi], C.pink, { bottom: false });
  roof(out, frontX + 0.12, end, lo, hi, 16.62, 18.57, tier);
  for (const [edge, inner, sign] of [
    [north, lo, -1],
    [south, hi, 1],
  ]) {
    const x1 = end - 0.04,
      y0 = 10.72,
      y1 = 12.78;
    const a = [frontX + 0.01, y0, edge + sign * 0.21],
      b = [x1, y0, edge + sign * 0.21],
      c = [x1, y1, inner],
      d = [frontX + 0.01, y1, inner];
    upTri(out, 'clay', a, b, c, C.orange);
    upTri(out, 'clay', c, d, a, C.orange);
    const wall =
      sign < 0
        ? wallFace([end, edge], [frontX + 0.01, edge])
        : wallFace([frontX + 0.01, edge], [end, edge]);
    const tWall = sign < 0 ? wallFace([end, lo], [start, lo]) : wallFace([start, hi], [end, hi]);
    for (let j = 0; j < 6 && tier; j++) {
      const p = 2.29 + j * 4.23,
        m = sign < 0 ? wall.length - p : p;
      if (j < 5) pane(out, wall, m, 6.42, 0.76, 3.26, tier);
      pane(out, tWall, sign < 0 ? tWall.length - p : p, 13.21, 0.58, 2.37, tier);
      if (tier >= 2 && j < 5)
        fbox(out, 'ashlar', wall, m + 0.8, m + 1.07, -0.48, 10.61, -0.023, 0.34, C.surround);
    }
    stringCourse(out, wall, y0 + 0.01, tier);
    if (tier === 3) {
      for (let i = 0; i < Math.floor((x1 - frontX) / 0.7); i++) {
        const x = frontX + 0.4 + 0.7 * i;
        beam(
          out,
          'clay',
          [x, y0 + 0.03, edge + sign * 0.19],
          [x, y1 + 0.03, inner],
          0.057,
          0.058,
          tint(C.warm, i, 0.14),
        );
      }
    }
  }
  const groups = [
    {
      ring: [...plan.slice(20, 28), [17.29, north]],
      x0: 2.04,
      x1: 12.92,
      z0: -22.1,
      z1: -10.95,
      h: 10.04,
      top: 13.3,
      across: true,
      // The narrow arm towards the apses, at the same pitch, out of the slope of the wide roof.
      arm: { x0: 8, x1: 17.35, z0: -15.6, top: 11.42 },
    },
    {
      ring: [...plan.slice(0, 4), [20.24, 10.68], plan[33]],
      x0: 3.31,
      x1: 20.23,
      z0: 10.68,
      z1: 20.77,
      h: 7.35,
      top: 9.48,
      across: false,
    },
  ];
  for (const g of groups) {
    extrude(out, 'ashlar', g.ring, base, g.h, C.ashlar, { top: false });
    roof(
      out,
      g.x0,
      g.x1,
      g.z0,
      g.z1,
      g.h,
      g.top,
      tier,
      g.across,
      true,
      g.across ? C.warm : C.orange,
    );
    if (g.arm)
      roof(out, g.arm.x0, g.arm.x1, g.arm.z0, g.z1, g.h, g.arm.top, tier, false, true, C.warm);
  }
  const corner = [
    [7.88, -6.16],
    [18.08, -6.16],
    [18.08, 5.38],
    [7.88, 5.38],
  ];
  extrude(out, 'ashlar', corner, 14.2, 21.29, C.pink, { top: false });
  for (const [i, p] of outwardRing(corner).entries()) {
    const q = outwardRing(corner)[(i + 1) % corner.length],
      F = wallFace(p, q);
    if (tier >= 1) pane(out, F, F.length * 0.5, 18.0, 0.92, 2.06, tier);
    stringCourse(out, F, 21.26, tier);
  }
  roof(out, 7.88, 18.08, -6.16, 5.38, 21.29, 22.49, tier, false, true, C.orange);
}
function belfry(out, tier) {
  const x0 = 6.77,
    x1 = 13.01,
    z0 = -21.91,
    z1 = -15.59,
    lo = 15.37,
    spring = 17.61,
    cap = 19.26;
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  extrude(out, 'ashlar', ring, base, lo, C.ashlar, { top: false });
  abox(
    out,
    'granite',
    [x0 + 0.005, lo - 0.11, z0 + 0.005],
    [x1 - 0.005, lo, z1 - 0.005],
    C.grayDark,
    { bottom: false },
  );
  const r = outwardRing(ring);
  for (let i = 0; i < 4; i++) {
    const F = wallFace(r[i], r[(i + 1) % 4]),
      mid = F.length / 2;
    if (tier >= 1 && i % 2 === 0) pane(out, F, mid, 10.65, 1.17, 2.39, tier);
    arches(out, F, mid * 0.51, 0.57, lo, spring, cap, mid, 0.36, tier, false);
    const q = wallFace(
      F.P(mid, 0).filter((_, j) => j !== 1),
      F.P(F.length, 0).filter((_, j) => j !== 1),
    );
    arches(out, q, q.length * 0.49, 0.57, lo, spring, cap, q.length, 0.36, tier, false);
    stringCourse(out, F, 19.26, tier);
  }
  if (tier >= 1) {
    for (const k of [-1, 1])
      lathe(
        out,
        'bronze',
        [(x0 + x1) / 2 + k * 1.35, (z0 + z1) / 2],
        [
          [15.7, 0.41, 0.41],
          [15.89, 0.39, 0.39],
          [16.19, 0.235, 0.235],
          [16.8, 0.19, 0.19],
          [16.88, 0.12, 0.12],
        ],
        tier === 3 ? 12 : 7,
        C.bell,
        { capBottom: true },
      );
  }
  roof(out, x0, x1, z0, z1, cap, 20.79, tier, false, true, C.warm);
}
function eastEnd(out, tier) {
  const parts = [
    {
      ring: [[17.15, -11.52], ...plan.slice(14, 21).reverse(), [17.1, -4.62]],
      c: [17.15, -8.05],
      h: 10.8,
      d: 1.38,
    },
    {
      ring: [[17.15, 6.08], ...plan.slice(7, 15), [17.15, -4.62]],
      c: [17.63, 0.25],
      h: 15.14,
      d: 1.54,
    },
    {
      ring: [[17.15, 6.08], ...plan.slice(3, 8).reverse(), [17.15, 12.55]],
      c: [17.15, 9.27],
      h: 10.77,
      d: 1.34,
    },
  ];
  for (const group of parts) {
    const ring = outwardRing(group.ring),
      h = group.h;
    extrude(out, 'ashlar', ring, base, h, C.pink, { top: false });
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        b = ring[(j + 1) % ring.length];
      upTri(
        out,
        'clay',
        [a[0], h, a[1]],
        [b[0], h, b[1]],
        [group.c[0], h + group.d, group.c[1]],
        tint(C.orange, j, 0.096),
      );
      if (Math.max(a[0], b[0]) < 18.6 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 5) continue;
      const F = wallFace(a, b);
      stringCourse(out, F, h - 0.12, tier);
      if (tier >= 1 && j % 2 === 0 && F.length > 1.4)
        pane(
          out,
          F,
          F.length * 0.51,
          h * 0.43,
          0.56,
          h * 0.32,
          tier,
          j % 4 === 0 ? C.dark : C.glass,
        );
      if (tier >= 2) {
        for (const y of [h * 0.36, h * 0.71, h * 0.88]) {
          fbox(
            out,
            'dress',
            F,
            0.027,
            F.length - 0.027,
            y - 0.06,
            y + 0.073,
            0.002,
            0.071,
            C.surround,
          );
          if (tier === 3)
            for (let i = 0; i < Math.floor(F.length / 0.28); i++) {
              const x = 0.13 + i * 0.24;
              if (x + 0.062 < F.length)
                fbox(
                  out,
                  'dress',
                  F,
                  x - 0.06,
                  x + 0.06,
                  y + 0.01,
                  y + 0.055,
                  0.065,
                  0.094,
                  tint(C.grayDark, i + j * 33, 0.12),
                );
            }
        }
        const [x, , z] = F.P(0.008, 0, 0.086);
        lathe(
          out,
          'dress',
          [x, z],
          [
            [h * 0.34, 0.122, 0.122],
            [h * 0.38, 0.098, 0.098],
            [h * 0.89, 0.098, 0.098],
            [h - 0.25, 0.149, 0.149],
          ],
          tier === 3 ? 10 : 6,
          C.gray,
        );
      }
    }
  }
}
function ashlarSheet(out, k, ref, p, n, uv, color, tier) {
  const [a, b, c, d] = p,
    height = d[1] - a[1],
    w = Math.hypot(b[2] - a[2], b[0] - a[0]);
  const emit = (q, t) => out.addQuad(k, ref, q.map(rotate), rotate(n), uv, t);
  if (
    tier !== 3 ||
    k !== 'ashlar' ||
    Math.abs(n[1]) > 0.001 ||
    height < 1 ||
    w < 1.3 ||
    Math.abs(a[1] - b[1]) > 0.001 ||
    Math.abs(c[1] - d[1]) > 0.001
  ) {
    emit(p, color);
    return;
  }
  emit(
    p,
    color.map((q) => q * 0.925),
  );
  const count = Math.max(1, Math.round(height / 0.635)),
    v = height / count,
    h = 1.02;
  for (let j = 0; j < count; j++) {
    const y0 = a[1] + j * v + 0.009,
      y1 = a[1] + (j + 1) * v - 0.009,
      o = (j % 2) * h * 0.5;
    const at = (x, y) => [
      a[0] + ((b[0] - a[0]) * x) / w + n[0] * 0.0012,
      y,
      a[2] + ((b[2] - a[2]) * x) / w + n[2] * 0.0012,
    ];
    const seed = Math.round(a[0] * 23 + a[2] * 19 + a[1] * 13) + j * 23;
    for (let i = -1; i * h + o < w; i++) {
      const choose = (z) => 0.085 * ((Math.imul(seed + z + 819, 0x1d2a49c) >>> 17) / 16384 - 1);
      const l = Math.max(0.009, i * h + o + choose(i) + 0.009),
        r = Math.min(w - 0.009, (i + 1) * h + o + choose(i + 1) - 0.009);
      if (r - l < 0.07) continue;
      const tone = tint(
        i % 9 === 3 ? color.map((q, j) => q * (j === 0 ? 1.017 : 0.955)) : color,
        seed + i,
        0.062,
      );
      emit([at(l, y0), at(r, y0), at(r, y1), at(l, y1)], tone);
    }
  }
}
function build(out, tier) {
  const o = {
    addQuad: (k, r, p, n, uv, c) => ashlarSheet(out, k, r, p, n, uv, c, tier),
    addTriangle: (k, r, p, n, uv, c) => out.addTriangle(k, r, p.map(rotate), rotate(n), uv, c),
    addConvexPolygon: (k, r, p, n, uv, c) =>
      out.addConvexPolygon(k, r, p.map(rotate), rotate(n), uv, c),
  };
  body(o, tier);
  naveFront(o, tier);
  eastEnd(o, tier);
  belfry(o, tier);
}
export const buildSkyline = outward((o) => build(o, 0), { grade: -3 });
export const buildDistrict = outward((o) => build(o, 1), { grade: -3 });
export const buildStreet = outward((o) => build(o, 2), { grade: -3 });
export const buildCloseup = outward((o) => build(o, 3), { grade: -3 });
export const buildMaster = buildCloseup;
