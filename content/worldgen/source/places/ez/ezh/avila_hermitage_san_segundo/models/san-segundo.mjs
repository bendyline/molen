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
  caleno: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.965 },
  grey: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  dressing: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  lead: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  bell: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
};
const C = {
  caleno: rgb('b99b70'),
  palewall: rgb('c4a677'),
  oldGrey: rgb('89877c'),
  gray: rgb('a4a095'),
  dress: rgb('c2aa82'),
  pale: rgb('c5b791'),
  timber: rgb('6c4c37'),
  shadow: rgb('483629'),
  clay: rgb('9e6249'),
  warmtile: rgb('ac7555'),
  mortar: rgb('b29f86'),
  lead: rgb('696969'),
  bronze: rgb('524f43'),
};
const {
  plan,
  axes: { u, v },
} = site;
const world = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const south = (plan[3][1] + plan[4][1]) * 0.5,
  west = plan[3][0],
  north = plan[2][1],
  mainE = 11.34;
const levels = [4, 6, 10, 16];
const base = -2.78,
  doorBase = 0.99,
  doorX = -0.24;
function tint(color, i, strength = 0.069) {
  const f = 1 + strength * ((Math.imul(i + 37, 0x2d6b573) >>> 17) / 16384 - 1);
  return color.map((c) => c * f);
}
function up(out, slot, a, b, c, col) {
  const n = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  tri(out, slot, a, n > 0 ? c : b, n > 0 ? b : c, col);
}
function faceBox(out, k, F, a, b, y0, y1, d, col) {
  if (b - a < 0.005 || y1 - y0 < 0.005) return;
  quad4(out, k, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), col);
}
function arch(
  out,
  F,
  center,
  half,
  low,
  spring,
  top,
  from,
  to,
  depth,
  tier,
  door = false,
  outside = true,
) {
  const rr = roundArch(half, levels[tier]),
    P = ([x, y], d) => F.P(center + x, spring + y, d);
  faceBox(out, 'caleno', F, from, center - half, low, top, 0, C.caleno);
  faceBox(out, 'caleno', F, center + half, to, low, top, 0, C.caleno);
  if (door) {
    faceBox(out, 'wood', F, center - half, center + half, low, spring, -depth, C.timber);
    fan(
      out,
      'wood',
      rr
        .slice()
        .reverse()
        .map((q) => P(q, -depth)),
      C.timber,
    );
  }
  for (let k = 1; k < rr.length; k++) {
    const a = rr[k - 1],
      b = rr[k];
    const A = F.P(center + a[0], top),
      B = F.P(center + b[0], top);
    quad4(out, 'caleno', P(a, 0), P(b, 0), B, A, C.caleno);
    if (!outside) continue;
    quad4(out, 'dressing', P(a, 0), P(a, -depth), P(b, -depth), P(b, 0), tint(C.dress, k));
    const orders = door ? [1, 3, 4, 5][tier] : 1;
    const band = door ? 0.185 : 0.11;
    for (let j = 0; j < orders; j++) {
      const inner = (q, w) => q.map((x) => x * (1 + w / half));
      const from = j * band,
        to = from + band * 0.91,
        d = 0.018 + j * 0.049;
      quad4(
        out,
        'dressing',
        P(inner(a, from), d),
        P(inner(b, from), d),
        P(inner(b, to), d),
        P(inner(a, to), d),
        tint(C.dress, k + j * 27, 0.091),
      );
      if (tier >= 2 && door)
        beam(
          out,
          'dressing',
          P(inner(a, from + 0.037), d + 0.018),
          P(inner(b, from + 0.037), d + 0.018),
          0.048,
          0.054,
          tint(C.pale, k + 29 * j),
        );
    }
  }
  if (outside)
    for (const side of [-1, 1]) {
      const x = center + side * half;
      const q = [F.P(x, low, 0), F.P(x, spring, 0), F.P(x, spring, -depth), F.P(x, low, -depth)];
      quad4(out, 'dressing', ...(side < 0 ? q.reverse() : q), C.dress);
    }
}
function archDoor(out, F, tier) {
  const c = doorX - west,
    h = 0.94,
    spring = 3.14;
  arch(out, F, c, h, doorBase, spring, 6.33, 0, F.length, 0.33, tier, true);
  faceBox(out, 'caleno', F, 0, F.length, base, doorBase, 0, C.caleno);
  if (tier >= 1) {
    for (const sign of [-1, 1])
      for (let j = 0; j < (tier === 1 ? 2 : 4); j++) {
        const x = c + sign * (h + 0.094 + 0.195 * j),
          p = F.P(x, 0, 0.08 + j * 0.034);
        const profile = [
          [doorBase, 0.113, 0.113],
          [doorBase + 0.215, 0.119, 0.119],
          [doorBase + 0.276, 0.081, 0.081],
          [spring - 0.27, 0.076, 0.076],
          [spring - 0.23, 0.105, 0.105],
          [spring - 0.09, 0.119, 0.119],
          [spring, 0.119, 0.119],
        ];
        if (tier >= 2)
          lathe(out, 'dressing', [p[0], p[2]], profile, tier === 3 ? 9 : 6, tint(C.dress, j + 19));
        else fbox(out, 'dressing', F, x - 0.085, x + 0.085, doorBase, spring, 0, 0.153, C.dress);
      }
    const treads = [0.99, 0.86, 0.7, 0.53, 0.37];
    for (let j = 0; j < treads.length; j++) {
      const e = c - h - 0.18 - 0.105 * j,
        z = 0.41 + 0.22 * j;
      fbox(out, 'grey', F, e, 2 * c - e, base, treads[j], -0.055 + 0.21 * j, z, C.gray);
    }
  }
  if (tier >= 2) {
    for (let j = 1; j < 8; j++) {
      const q = c - h + (j * h) / 4,
        y = spring + Math.sqrt(h * h - Math.pow(q - c, 2)) - 0.048;
      fbox(
        out,
        'wood',
        F,
        q - 0.015,
        q + 0.015,
        doorBase + 0.03,
        y,
        -0.325,
        -0.314,
        tint(C.shadow, j),
      );
    }
    fbox(out, 'bell', F, c + 0.3, c + 0.41, 2.03, 2.14, -0.319, -0.27, C.bronze);
  }
}
function roofPlane(out, a, b, c, d, tier, col = C.clay) {
  up(out, 'clay', a, b, c, col);
  up(out, 'clay', a, c, d, col);
  if (tier < 2) return;
  const n = Math.floor(Math.hypot(b[0] - a[0], b[2] - a[2]) / (tier === 3 ? 0.45 : 1.2));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const p = a.map((v, j) => v + (b[j] - v) * t + (j === 1 ? 0.034 : 0));
    const q = d.map((v, j) => v + (c[j] - v) * t + (j === 1 ? 0.034 : 0));
    beam(out, 'clay', p, q, 0.049, 0.059, tint(C.warmtile, i, 0.17));
  }
}
function wings(out, tier) {
  const a = west + 0.18,
    b = mainE;
  abox(out, 'caleno', [a, base, north + 1.62], [b, 6.33, south - 0.45], C.caleno, {
    bottom: false,
  });
  const F = wallFace([west, south], [plan[4][0], south]);
  archDoor(out, F, tier);
  const inside = [-4.15, 3.06],
    nose = 11.57;
  abox(out, 'caleno', [a, 6.32, inside[0]], [b, 7.54, inside[1]], C.palewall, { bottom: false });
  gableRoof(out, 'clay', [west - 0.11, -0.54], [b + 0.14, -0.54], 7.25, 7.54, 9.36, C.warmtile, {
    overhang: 0.22,
    endSlot: 'caleno',
    endColor: C.caleno,
  });
  roofPlane(
    out,
    [west - 0.15, 6.37, south + 0.27],
    [nose + 0.23, 6.37, south + 0.27],
    [b + 0.23, 7.52, inside[1]],
    [west - 0.1, 7.52, inside[1]],
    tier,
    C.clay,
  );
  roofPlane(
    out,
    [west - 0.64, 6.19, north - 0.18],
    [4.76, 6.19, -8.02],
    [b + 0.13, 7.51, inside[0]],
    [west - 0.48, 7.51, inside[0]],
    tier,
    C.clay,
  );
  const nw = outwardRing([plan[21], plan[20], plan[19], plan[18], [4.4, -5.78], [-2.62, -5.76]]);
  extrude(out, 'caleno', nw, base, 5.42, C.caleno, { top: false });
  gableRoof(out, 'clay', [-2.74, -9.0], [4.45, -9.0], 7.0, 5.42, 6.59, C.clay, {
    overhang: 0.18,
    endSlot: 'grey',
    endColor: C.oldGrey,
  });
  const westWing = [plan[0], plan[1], plan[2], [-2.36, -10.83], plan[21]];
  extrude(out, 'caleno', westWing, base, 4.81, C.caleno, { top: false });
  roofPlane(
    out,
    [plan[0][0], 4.82, plan[0][1]],
    [plan[21][0], 4.83, plan[21][1]],
    [-2.36, 5.43, -10.83],
    [plan[1][0], 5.43, plan[1][1]],
    tier,
    C.warmtile,
  );
  const fill = outwardRing(westWing);
  const pitch = (z) =>
    4.82 + Math.max(0, Math.min(1, (z - plan[0][1]) / (-10.83 - plan[0][1]))) * 0.61;
  for (const [i, a] of fill.entries()) {
    const b = fill[(i + 1) % fill.length];
    quad4(
      out,
      'caleno',
      [a[0], 4.78, a[1]],
      [b[0], 4.78, b[1]],
      [b[0], pitch(b[1]), b[1]],
      [a[0], pitch(a[1]), a[1]],
      C.caleno,
    );
  }
  const w = wallFace(plan[2], plan[3]);
  faceBox(out, 'caleno', w, 0, w.length, base, 6.33, 0, C.caleno);
  for (const F0 of [F, wallFace([4.41, -7.02], [a, -10.77])]) {
    if (tier >= 1) fbox(out, 'dressing', F0, 0, F0.length, 6.21, 6.43, -0.11, 0.16, C.dress);
    if (tier >= 2)
      for (let i = 0; i < Math.floor(F0.length / 0.56); i++) {
        const p = (i + 0.5) * 0.56;
        fbox(
          out,
          'dressing',
          F0,
          p - 0.073,
          p + 0.073,
          6.03,
          6.25,
          0.02,
          0.13,
          tint(C.dress, i, 0.11),
        );
      }
  }
  for (const [x, h, d] of [
    [8.41, 4.98, 0.97],
    [10.37, 5.37, 1.08],
  ]) {
    const a0 = [x - 0.37, base, south - 0.09],
      b0 = [x + 0.37, base, south + d],
      p = [x - 0.37, h, south - 0.06],
      q = [x + 0.37, h, south - 0.06];
    const r = [x - 0.37, h - 0.87, south + d],
      s = [x + 0.37, h - 0.87, south + d];
    quad4(out, 'grey', p, q, s, r, C.gray);
    quad4(out, 'grey', [a0[0], base, b0[2]], [b0[0], base, b0[2]], s, r, C.oldGrey);
    quad4(out, 'grey', a0, [a0[0], base, b0[2]], r, p, C.oldGrey);
    quad4(out, 'grey', b0, [b0[0], base, a0[2]], q, s, C.gray);
  }
}
function bellWall(out, tier) {
  const px = -11.35,
    za = -8.1,
    zb = 4.23;
  const F = wallFace([px, za], [px + 0.62, zb]),
    mid = F.length * 0.5;
  const cap = 10.31,
    spring = 9.42,
    low = 7.55,
    peak = 12.19,
    b = 0.7;
  const outside = [F, wallFace([px + 0.62 + 0.63, zb], [px + 0.63, za])];
  for (const g of outside) {
    for (let j = 0; j < 2; j++) {
      const half = g.length / 2;
      arch(
        out,
        g,
        half * (0.51 + 1 * j),
        b,
        low,
        spring,
        cap,
        j * half,
        (j + 1) * half,
        0.56,
        tier,
        false,
      );
    }
    const A = g.P(0, cap),
      B = g.P(g.length, cap),
      C0 = g.P(mid, peak);
    tri(out, 'caleno', A, B, C0, C.palewall);
    faceBox(out, 'caleno', g, 0, g.length, 6.3, low, 0, C.caleno);
    for (const [p, q] of [
      [A, C0],
      [C0, B],
    ]) {
      if (tier >= 1) beam(out, 'lead', p, q, 0.167, 0.295, C.lead);
    }
  }
  for (const [a, b0] of [
    [F.P(0, 0), outside[1].P(outside[1].length, 0)],
    [outside[1].P(0, 0), F.P(F.length, 0)],
  ]) {
    quad4(
      out,
      'caleno',
      [a[0], 6.3, a[2]],
      [b0[0], 6.3, b0[2]],
      [b0[0], cap, b0[2]],
      [a[0], cap, a[2]],
      C.caleno,
    );
  }
  if (tier >= 1) {
    for (const i of [0, 1]) {
      const y = F.P(F.length * (0.253 + 0.495 * i), 0, -0.285),
        r = 0.4;
      lathe(
        out,
        'bell',
        [y[0], y[2]],
        [
          [8.03, r, r],
          [8.18, r * 0.94, r * 0.94],
          [8.47, r * 0.68, r * 0.68],
          [9.03, r * 0.51, r * 0.51],
          [9.13, r * 0.4, r * 0.4],
        ],
        tier === 3 ? 12 : 7,
        C.bronze,
        { capBottom: true },
      );
      beam(
        out,
        'wood',
        F.P(F.length * (0.253 + 0.495 * i) - 0.66, 9.23, -0.32),
        F.P(F.length * (0.253 + 0.495 * i) + 0.66, 9.23, -0.32),
        0.13,
        0.13,
        C.shadow,
      );
    }
  }
  if (tier >= 2) {
    const a = F.P(mid, 12.2, -0.22),
      b = F.P(mid, 12.78, -0.22);
    beam(out, 'bell', a, b, 0.048, 0.054, C.bronze);
    beam(
      out,
      'bell',
      F.P(mid - 0.21, 12.59, -0.22),
      F.P(mid + 0.21, 12.59, -0.22),
      0.049,
      0.052,
      C.bronze,
    );
  }
}
function apses(out, tier) {
  const shapes = [
    {
      ring: [[10.95, -5.63], ...plan.slice(14, 18).reverse(), [10.91, -1.52]],
      axis: [10.91, -3.56],
      e: 5.61,
      h: 0.96,
    },
    {
      ring: [[10.91, -1.52], ...plan.slice(9, 15).reverse(), [10.91, 5.56]],
      axis: [10.98, 2.2],
      e: 7.24,
      h: 1.13,
    },
    {
      ring: [[10.91, 5.56], ...plan.slice(4, 10).reverse(), [10.91, 11.57]],
      axis: [11.11, 8.34],
      e: 5.67,
      h: 1.01,
    },
  ];
  for (const q of shapes) {
    const r = outwardRing(q.ring);
    extrude(out, 'caleno', r, base, q.e, C.palewall, { top: false });
    for (let i = 0; i < r.length; i++) {
      const p = r[i],
        s = r[(i + 1) % r.length];
      up(
        out,
        'clay',
        [p[0], q.e, p[1]],
        [s[0], q.e, s[1]],
        [q.axis[0], q.e + q.h, q.axis[1]],
        tint(C.clay, 24 + i, 0.11),
      );
      if (!tier || Math.min(p[0], s[0]) < 11.01) continue;
      const F = wallFace(p, s);
      fbox(out, 'dressing', F, 0, F.length, q.e - 0.15, q.e + 0.023, -0.045, 0.095, C.dress);
      if (tier >= 2) {
        const n = Math.floor(F.length / 0.38);
        for (let j = 0; j < n; j++) {
          const x = (F.length * (j + 0.5)) / n;
          fbox(
            out,
            'dressing',
            F,
            x - 0.064,
            x + 0.064,
            q.e - 0.295,
            q.e - 0.13,
            0,
            0.095,
            tint(C.dress, i + j, 0.11),
          );
        }
      }
    }
  }
}
function blockColor(p, y, color, i) {
  const [x, z] = p;
  if (
    z > south - 0.035 &&
    x < doorX - 1.74 + 0.15 * Math.sin(i * 12.73) &&
    y < 4.05 - 0.25 * Math.abs(x + 6.26) + 0.56 * Math.sin(i * 9.13)
  ) {
    const mix = i % 7 === 3 ? C.caleno.map((q, j) => q * 0.24 + C.oldGrey[j] * 0.76) : C.oldGrey;
    return tint(mix, i, 0.155);
  }
  if (y < 0.68 && x < 3.8) return tint(i % 6 === 4 ? C.caleno : C.oldGrey, i, 0.106);
  if (i % 13 === 4)
    return tint(
      color.map((q, j) => q * 0.62 + C.pale[j] * 0.38),
      i,
      0.073,
    );
  return tint(color, i, 0.095);
}
function stoneFace(out, k, r, p, n, uv, c, tier) {
  const [a, b, d, e] = p,
    h = e[1] - a[1],
    w = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const emit = (q, col) => out.addQuad(k, r, q.map(world), world(n), uv, col);
  if (
    tier < 2 ||
    k !== 'caleno' ||
    h < 0.6 ||
    w < 1.1 ||
    Math.abs(n[1]) > 0.002 ||
    Math.abs(b[1] - a[1]) > 0.002 ||
    Math.abs(d[1] - e[1]) > 0.002
  ) {
    emit(p, c);
    return;
  }
  emit(p, C.mortar);
  const count = Math.max(1, Math.round(h / (tier === 3 ? 0.4 : 0.71))),
    step = h / count,
    unit = tier === 3 ? 0.619 : 1.12;
  const pos = (x, y) => [
    a[0] + ((b[0] - a[0]) * x) / w + n[0] * 0.0017,
    y,
    a[2] + ((b[2] - a[2]) * x) / w + n[2] * 0.0017,
  ];
  for (let j = 0; j < count; j++) {
    const lo = a[1] + j * step + 0.011,
      hi = a[1] + (j + 1) * step - 0.011;
    const shift = (j % 2) * 0.52 * unit,
      seed = Math.round(a[0] * 5 + a[2] * 11 + a[1] * 23) + j * 89;
    const off = (i) => 0.075 * ((Math.imul(seed + i + 979, 0x2b17ce5) >>> 17) / 16384 - 1);
    for (let i = -1; i * unit + shift < w; i++) {
      const l = Math.max(0.009, i * unit + shift + off(i) + 0.011),
        r = Math.min(w - 0.009, (i + 1) * unit + shift + off(i + 1) - 0.011);
      if (r - l < 0.039) continue;
      const [x, , z] = pos((l + r) * 0.5, (lo + hi) * 0.5);
      emit(
        [pos(l, lo), pos(r, lo), pos(r, hi), pos(l, hi)],
        blockColor([x, z], (lo + hi) * 0.5, c, seed + i),
      );
    }
  }
}
function build(out, tier) {
  const o = {
    addQuad: (k, r, p, n, uv, c) => stoneFace(out, k, r, p, n, uv, c, tier),
    addTriangle: (k, r, p, n, uv, c) => out.addTriangle(k, r, p.map(world), world(n), uv, c),
    addConvexPolygon: (k, r, p, n, uv, c) =>
      out.addConvexPolygon(k, r, p.map(world), world(n), uv, c),
  };
  wings(o, tier);
  bellWall(o, tier);
  apses(o, tier);
}
export const buildSkyline = outward((o) => build(o, 0), { grade: -2 });
export const buildDistrict = outward((o) => build(o, 1), { grade: -2 });
export const buildStreet = outward((o) => build(o, 2), { grade: -2 });
export const buildCloseup = outward((o) => build(o, 3), { grade: -2 });
export const buildMaster = buildCloseup;
