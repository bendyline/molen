import {
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.37 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.47, metallic: 0.38 },
};

const buff = rgb('bca282');
const brown = rgb('a99377');
const dressing = rgb('cbb49a');
const sage = rgb('9ca78e');
const fadedRed = rgb('b8997d');
const plinth = rgb('b0a48d');
const paleSlate = rgb('88847e');
const darkSlate = rgb('726e6a');
const glass = rgb('445252');
const door = rgb('67543e');
const gold = rgb('d2ab61');
const { east, south } = site.axes;
const p = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const [e, , n] = p(x, 0, z);
  return [e, n];
};
const side = (x0, x1, z, sign) =>
  sign > 0 ? wallFace(xz(x0, z), xz(x1, z)) : wallFace(xz(x1, z), xz(x0, z));
const end = (z0, z1, x, sign) =>
  sign > 0 ? wallFace(xz(x, z1), xz(x, z0)) : wallFace(xz(x, z0), xz(x, z1));
const lerp = (a, b, t) => a + (b - a) * t;
const tone = (i, j = 0) => 0.88 + ((i * 23 + j * 11 + 59) % 28) / 100;
const shade = (c, t) => c.map((x) => Math.min(0.96, x * t));
const W = -22.66,
  E = 31.29,
  N = -13.82,
  S = 13.62;
const c0 = -5.6,
  c1 = 11.05;
const [towerX, towerZ] = site.cupolaControl.localCenter;
const arch = (u, y, width, height, kind = 'blind') => ({ u, y, width, height, kind });
const face = (out, slot, F, a, b, y0, y1, d, col) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), col);

function raised(out, slot, F, u0, u1, y0, y1, d0, d1, col) {
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, col);
}

function courses(out, F, u0, u1, y0, y1, depth, level, seed, col = buff) {
  if (u1 - u0 < 0.018 || y1 - y0 < 0.018) return;
  const rows = level < 2 ? 1 : Math.ceil((y1 - y0) / (level === 2 ? 1.62 : 0.91));
  const columns = level < 2 ? 1 : Math.ceil((u1 - u0) / (level === 2 ? 2.44 : 1.55));
  for (let j = 0; j < rows; j++) {
    const a = lerp(y0, y1, j / rows),
      b = lerp(y0, y1, (j + 1) / rows);
    const inset = j % 2 ? 0.18 : -0.19;
    for (let i = 0; i < columns; i++) {
      const l = i === 0 ? u0 : lerp(u0, u1, (i + inset) / columns);
      const r = i === columns - 1 ? u1 : lerp(u0, u1, (i + 1 + inset) / columns);
      face(out, 'ashlar', F, l, r, a, b, depth, shade(col, tone(i + seed, j)));
      if (level === 3 && r - l > 0.18 && b - a > 0.18)
        face(
          out,
          'ashlar',
          F,
          l + 0.012,
          r - 0.012,
          a + 0.011,
          b - 0.011,
          depth + 0.014,
          shade(col, tone(i + seed, j) * 1.055),
        );
    }
  }
}

function archBorder(out, F, u, spring, path, depth, thickness, col, level) {
  const P = ([x, y], size, d) => F.P(u + x * size, spring + y * size, d);
  const half = Math.abs(path[0][0]);
  const scale = 1 + thickness / half;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    quad4(
      out,
      'trim',
      P(a, 1, depth),
      P(b, 1, depth),
      P(b, scale, depth + 0.04),
      P(a, scale, depth + 0.04),
      shade(col, level > 1 ? tone(i, 2) : 1),
    );
  }
}

function opening(out, F, o, level, col) {
  const { u, y, width, height, kind } = o;
  const r = width / 2;
  const a = u - r,
    b = u + r;
  const spring = y + height - r;
  const aperture = roundArch(r, level === 3 ? 12 : level === 2 ? 8 : level === 1 ? 4 : 5);
  const depth = kind === 'through' ? 8.85 : kind === 'blind' || kind === 'carved' ? 0.71 : 0.5;
  const isSolid = kind === 'blind' || kind === 'carved';
  const at = ([x, v], d = 0) => F.P(u + x, spring + v, d);
  if (kind !== 'through') {
    const back = [
      F.P(a, y, -depth),
      F.P(b, y, -depth),
      ...aperture.toReversed().map((e) => at(e, -depth)),
    ];
    fan(
      out,
      isSolid ? 'ashlar' : kind === 'door' ? 'timber' : 'glass',
      back,
      isSolid ? shade(col, 0.84) : kind === 'door' ? door : glass,
    );
  }
  for (let i = 1; i < aperture.length; i++) {
    const l = aperture[i - 1],
      r = aperture[i];
    const roof = y + height + 0.019;
    quad4(
      out,
      'ashlar',
      at(l),
      at(r),
      F.P(u + r[0], roof),
      F.P(u + l[0], roof),
      shade(col, tone(i, 3)),
    );
    quad4(out, 'trim', at(l, -depth), at(r, -depth), at(r), at(l), brown);
  }
  quad4(out, 'trim', F.P(a, y), F.P(a, y, -depth), F.P(a, spring, -depth), F.P(a, spring), brown);
  quad4(out, 'trim', F.P(b, y, -depth), F.P(b, y), F.P(b, spring), F.P(b, spring, -depth), brown);
  quad4(out, 'trim', F.P(a, y), F.P(b, y), F.P(b, y, -depth), F.P(a, y, -depth), dressing);
  if (level < 1) return;

  const t = kind === 'through' ? 0.39 : kind === 'carved' ? 0.31 : kind === 'blind' ? 0.21 : 0.12;
  if (level > 1 || kind !== 'window')
    archBorder(out, F, u, spring, aperture, 0.057, t, dressing, level);
  if (level === 1) return;
  for (const x of [a - t, b])
    raised(out, 'trim', F, x, x + t, y - 0.03, spring + 0.085, -0.01, 0.093, dressing);
  if (level >= 2) {
    archBorder(out, F, u, spring, aperture, 0.102, t * 0.43, shade(dressing, 1.06), level);
    if (!isSolid && kind === 'window') {
      raised(out, 'trim', F, u - r - 0.08, u + r + 0.08, y - 0.08, y + 0.03, -0.04, 0.1, dressing);
      if (level === 3)
        for (let h = y + 0.39; h < spring; h += 0.58)
          face(
            out,
            'glass',
            F,
            u - r + 0.04,
            u + r - 0.04,
            h,
            h + 0.034,
            -depth + 0.019,
            shade(glass, 1.32),
          );
    }
  }
}

function wall(out, F, bottom, top, openings, level, seed, col = buff) {
  // Different heights can share a strip, such as the door below a gable window.
  const cuts = [
    ...new Set([
      0,
      F.length,
      ...openings.flatMap(({ u, width }) => [u - width / 2, u + width / 2]),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const stencil = openings
      .filter((o) => o.u - o.width / 2 < b - 0.001 && o.u + o.width / 2 > a + 0.001)
      .sort((l, r) => l.y - r.y);
    let floor = bottom;
    for (const o of stencil) {
      courses(out, F, a, b, floor, o.y, 0, level, seed + i, col);
      floor = o.y + o.height + 0.019;
    }
    courses(out, F, a, b, floor, top, 0, level, seed + i, col);
  }
  for (const o of openings) opening(out, F, o, level, col);
}

function gableFace(out, F, l, r, eave, ridge, level) {
  const mid = (l + r) / 2;
  tri(out, 'ashlar', F.P(l, eave), F.P(r, eave), F.P(mid, ridge), buff);
  if (level === 0) return;
  for (const [a, b, y0, y1] of [
    [l, mid, eave, ridge],
    [mid, r, ridge, eave],
  ]) {
    quad4(
      out,
      'trim',
      F.P(a, y0 - 0.26, 0.16),
      F.P(b, y1 - 0.26, 0.16),
      F.P(b, y1, 0.21),
      F.P(a, y0, 0.21),
      dressing,
    );
    if (level >= 2)
      quad4(
        out,
        'trim',
        F.P(a, y0 - 0.54, 0.08),
        F.P(b, y1 - 0.54, 0.08),
        F.P(b, y1 - 0.38, 0.1),
        F.P(a, y0 - 0.38, 0.1),
        shade(sage, 0.9),
      );
  }
}

function topQuad(out, a, b, c, d, col) {
  const n = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
  if (n < 0) quad4(out, 'slate', a, b, c, d, col);
  else quad4(out, 'slate', d, c, b, a, col);
}

function roofPanel(out, a, b, c, d, level, seed) {
  topQuad(out, a, b, c, d, shade(paleSlate, tone(seed, 4)));
  if (level < 2) return;
  const count = Math.min(
    40,
    Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (level === 2 ? 1.22 : 0.7))),
  );
  const at = (from, to, t) => from.map((x, i) => lerp(x, to[i], t) + (i === 1 ? 0.075 : 0));
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count,
      w = 0.075 / count;
    topQuad(
      out,
      at(a, b, u - w),
      at(a, b, u + w),
      at(d, c, u + w),
      at(d, c, u - w),
      shade(i % 3 === 0 ? darkSlate : paleSlate, tone(i, seed)),
    );
  }
}

function alongGable(out, x0, x1, hz, eave, ridge, level, seed) {
  for (const s of [-1, 1]) {
    const edge = side(x0, x1, s * hz, s);
    raised(out, 'trim', edge, 0, edge.length, eave - 0.23, eave - 0.045, -0.045, 0.24, dressing);
    roofPanel(
      out,
      p(x0 - 0.26, eave, s * (hz + 0.31)),
      p(x1 + 0.26, eave, s * (hz + 0.31)),
      p(x1 + 0.26, ridge, 0),
      p(x0 - 0.26, ridge, 0),
      level,
      seed + s,
    );
  }
}

function crossingRoof(out, x0, x1, z0, z1, eave, ridge, level, seed) {
  for (const [edge, sign] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const mid = (x0 + x1) / 2;
    roofPanel(
      out,
      p(edge + 0.25 * sign, eave, z0 - 0.22),
      p(edge + 0.25 * sign, eave, z1 + 0.22),
      p(mid, ridge, z1 + 0.22),
      p(mid, ridge, z0 - 0.22),
      level,
      seed + sign,
    );
  }
}

function base(out) {
  for (const s of [-1, 1]) {
    const z = s === 1 ? S : N;
    const F = side(W, E, z, s);
    raised(out, 'trim', F, -0.18, F.length + 0.18, -2.5, 0, -0.19, 0.16, plinth);
    raised(out, 'trim', F, -0.29, F.length + 0.29, -0.34, 0.23, -0.17, 0.34, dressing);
  }
  for (const [x, s] of [
    [W, -1],
    [E, 1],
  ]) {
    const F = end(N, S, x, s);
    raised(out, 'trim', F, -0.19, F.length + 0.19, -2.5, 0, -0.2, 0.16, plinth);
    raised(out, 'trim', F, -0.38, F.length + 0.38, -0.34, 0.23, -0.15, 0.23, dressing);
  }
}

function naveAndAisles(out, level) {
  for (const s of [-1, 1]) {
    const z = s > 0 ? S : N;
    const segments = [
      [W, c0, 13.22],
      [c1, E, 16.15],
    ];
    for (let j = 0; j < segments.length; j++) {
      const [x0, x1, eave] = segments[j];
      const F = side(x0, x1, z, s);
      const n = j === 0 ? 3 : 4;
      const normal = Array.from({ length: n }, (_, i) =>
        arch(
          (F.length * (i + 0.5)) / n,
          7.45,
          (F.length / n) * 0.71,
          Math.min(eave - 7.68, 5.85),
          level >= 2 && i % 2 === 1 ? 'carved' : 'blind',
        ),
      );
      const scattered = [arch(F.length * 0.72, 2.2, 0.42, 2.55, 'window')];
      wall(
        out,
        F,
        0,
        eave,
        level >= 2 ? [...normal, ...scattered] : level === 1 ? normal : [],
        level,
        j + 3,
      );
      raised(out, 'trim', F, 0, F.length, eave - 0.29, eave - 0.025, -0.039, 0.28, dressing);
      const fade = j === 0 ? 18.75 : 22.52;
      roofPanel(
        out,
        p(x0 - 0.21, eave, z + s * 0.22),
        p(x1 + 0.2, eave, z + s * 0.22),
        p(x1 + 0.2, fade, s * 6.65),
        p(x0 - 0.21, fade, s * 6.65),
        level,
        4 + j,
      );
      const V = side(x0, x1, s * 6.66, s);
      const naveTop = 25.42;
      const windows = Array.from({ length: j === 0 ? 3 : 4 }, (_, i) => {
        const cnt = j === 0 ? 3 : 4,
          u = (V.length * (i + 0.5)) / cnt;
        return arch(
          u,
          fade + 0.12,
          j === 0 ? 3.85 : 2.05,
          Math.min(5.48, naveTop - fade - 0.35),
          j === 0 ? 'blind' : 'window',
        );
      });
      wall(out, V, fade - 0.04, naveTop, level >= 1 ? windows : [], level, 12 + j);
    }
    const Y = 25.42;
    const F = side(c0, c1, z, s);
    const u = F.length / 2;
    const feature = level >= 1 ? [arch(u, 6.75, 7.45, 16.25, 'carved')] : [];
    if (level >= 2)
      feature.push(
        arch(u, 0.23, 2.35, 4.8, 'door'),
        arch(u - 5.8, 9.62, 0.61, 3.2, 'window'),
        arch(u + 5.8, 9.62, 0.61, 3.2, 'window'),
      );
    wall(out, F, 0, Y, feature, level, 7);
    gableFace(out, F, 0, F.length, Y, 31.75, level);
    if (level >= 2) carvedInset(out, F, u, 8.4, 16.15, 13.05);
  }
  alongGable(out, W, E, 6.66, 25.42, 31.04, level, 15);
  crossingRoof(out, c0, c1, N, S, 25.43, 31.75, level, 21);
  // Closed vertical cheeks below the cross-axial roofs protect the exposed wall-to-roof transitions.
  for (const [x, s] of [
    [c0, -1],
    [c1, 1],
  ]) {
    for (const z of [
      [N, -6.67],
      [6.67, S],
    ]) {
      const F = end(...z, x, s);
      courses(out, F, 0, F.length, 13.18, 25.43, 0, level, 4);
    }
  }
}

function carvedInset(out, F, u, low, top, fanBase) {
  const d = -0.61;
  raised(out, 'ashlar', F, u - 0.94, u + 0.94, low, top, d - 0.18, d - 0.015, fadedRed);
  face(out, 'glass', F, u - 0.25, u + 0.25, low + 0.42, top - 0.4, d + 0.03, glass);
  for (const x of [u - 0.73, u + 0.59])
    raised(out, 'trim', F, x, x + 0.14, low - 0.06, top + 0.02, d - 0.05, d + 0.065, dressing);
  const r = 1.7;
  for (let j = 0; j < 13; j++) {
    const t = (Math.PI * (j + 0.22)) / 13,
      t1 = (Math.PI * (j + 0.67)) / 13;
    tri(
      out,
      'trim',
      F.P(u, fanBase + 4.19, d + 0.026),
      F.P(u + r * Math.cos(t), fanBase + 4.19 + r * Math.sin(t), d + 0.072),
      F.P(u + r * Math.cos(t1), fanBase + 4.19 + r * Math.sin(t1), d + 0.072),
      shade(dressing, tone(j, 7)),
    );
  }
  const hubY = fanBase + 4.04;
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5,
      b = ((j + 1) * Math.PI) / 5;
    tri(
      out,
      'trim',
      F.P(u, hubY, d + 0.104),
      F.P(u + 0.34 * Math.cos(a), hubY + 0.34 * Math.sin(a), d + 0.081),
      F.P(u + 0.34 * Math.cos(b), hubY + 0.34 * Math.sin(b), d + 0.081),
      shade(dressing, tone(j, 6)),
    );
  }
}

function eastAndWest(out, level) {
  for (const [x, s] of [
    [W, -1],
    [E, 1],
  ]) {
    const F = end(-6.66, 6.66, x, s);
    const u = F.length / 2;
    let windows = [];
    if (level >= 1)
      windows =
        s > 0
          ? [arch(u, 0.69, 7.42, 22.92, 'carved')]
          : [arch(u, 12.2, 8.1, 11.65, 'carved'), arch(u, 0.16, 3.74, 6.47, 'door')];
    wall(out, F, 0, 25.42, windows, level, 17);
    gableFace(out, F, 0, F.length, 25.42, 31.04, level);
    if (level >= 2) {
      if (s > 0) carvedInset(out, F, u, 7.0, 12.6, 17.25);
      else carvedInset(out, F, u, 13.1, 18.86, 16.65);
      for (const off of [-1.15, 0, 1.15]) {
        const q = u + off;
        raised(out, 'ashlar', F, q - 0.43, q + 0.43, 26.57, 28.19, 0, 0.098, fadedRed);
        archBorder(out, F, q, 27.98, roundArch(0.27, 6), 0.136, 0.115, dressing, level);
        face(out, 'glass', F, q - 0.128, q + 0.128, 26.73, 28.09, 0.14, glass);
      }
    }
    for (const k of [-1, 1]) {
      const z = k === 1 ? S : N;
      const [a, b] = [z, k * 6.66].sort((a, b) => a - b);
      const F2 = end(a, b, x, s);
      const low = s === 1 ? 16.15 : 13.22;
      const high = s === 1 ? 22.52 : 18.75;
      let arches = [];
      if (s > 0 && level >= 1)
        arches = [
          arch(F2.length * 0.247, 0.62, 2.64, k < 0 ? 14.1 : 11.92, 'blind'),
          arch(F2.length * 0.743, 0.67, 2.58, k > 0 ? 14.1 : 11.92, 'blind'),
        ];
      if (s < 0 && level >= 2) arches = [arch(F2.length * 0.53, 4.1, 0.59, 2.71, 'window')];
      wall(out, F2, 0, low, arches, level, 19);
      if (s > 0 && level >= 2) {
        const q = F2.length * (k > 0 ? 0.247 : 0.743);
        face(out, 'glass', F2, q - 0.195, q + 0.195, 3.8, 6.7, -0.655, glass);
      }
      const endHeight = k * s > 0 ? F2.length : 0;
      tri(out, 'ashlar', F2.P(0, low), F2.P(F2.length, low), F2.P(endHeight, high), buff);
    }
  }
}

function westPortico(out, level) {
  const west = -31.7,
    z0 = -5.92,
    z1 = 5.7;
  const width = z1 - z0;
  const center = (z0 + z1) / 2;
  const F = end(z0, z1, west, -1);
  const eave = 9.82,
    ridge = 13.24;
  const openingRule = arch(width / 2, 0.19, 7.04, 8.14, 'through');
  wall(out, F, 0, eave, [openingRule], level, 4);
  gableFace(out, F, 0, F.length, eave, ridge, level);
  for (const [z, sign] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const G = side(west, W, z, sign);
    wall(out, G, -2.5, eave, [], level, 6);
    raised(out, 'trim', G, -0.05, G.length + 0.05, -0.38, 0.24, -0.14, 0.21, plinth);
    const edge = z + 0.27 * sign;
    roofPanel(
      out,
      p(west - 0.25, eave, edge),
      p(W + 0.08, eave, edge),
      p(W + 0.08, ridge, center),
      p(west - 0.25, ridge, center),
      level,
      5,
    );
  }
  for (const [front, y] of [
    [-0.58, 0.11],
    [-1.13, -0.18],
    [-1.72, -0.48],
  ]) {
    raised(out, 'trim', F, 0.33, width - 0.33, y - 0.42, y, 0, -front, dressing);
  }
}

const tau = 2 * Math.PI;
const drumRing = (r) =>
  Array.from({ length: 16 }, (_, i) => {
    const t = ((i + 0.5) * tau) / 16;
    return [towerX + r * Math.cos(t), towerZ + r * Math.sin(t)];
  });

function tower(out, level) {
  const radius = site.cupolaControl.meanRadius,
    skirt = drumRing(radius);
  const start = 30.45,
    windowTop = 36.13,
    top = 39.36;
  const shoulderX0 = -4.78,
    shoulderX1 = 10.7;
  for (const s of [-1, 1]) {
    const x = s === 1 ? shoulderX1 : shoulderX0;
    const F = end(-7.86, 7.86, x, s);
    courses(out, F, 0, F.length, 26.37, 30.48, 0, level, 26, sage);
    const P = side(shoulderX0, shoulderX1, s * 7.8, s);
    courses(out, P, 0, P.length, 26.37, 30.48, 0, level, 25, sage);
    raised(out, 'trim', F, 0, F.length, 30.18, 30.49, -0.03, 0.19, dressing);
    raised(out, 'trim', P, 0, P.length, 30.18, 30.49, -0.03, 0.19, dressing);
    const x0 = shoulderX0 - 0.19,
      x1 = shoulderX1 + 0.19;
    roofPanel(
      out,
      p(x0, 30.48, s * 8.04),
      p(x1, 30.48, s * 8.04),
      p(x1, 31.06, s * 5.18),
      p(x0, 31.06, s * 5.18),
      level,
      14,
    );
    const edge = x + 0.21 * s;
    roofPanel(
      out,
      p(edge, 30.48, -7.88),
      p(edge, 30.48, 7.88),
      p(x - 0.98 * s, 31.12, 7.88),
      p(x - 0.98 * s, 31.12, -7.88),
      level,
      16,
    );
  }
  for (let i = 0; i < skirt.length; i++) {
    const a = skirt[i],
      b = skirt[(i + 1) % skirt.length];
    const F = wallFace(xz(...b), xz(...a));
    const u = F.length / 2;
    const win = level >= 1 ? [arch(u, 31.01, 0.61, 4.4, 'window')] : [];
    wall(out, F, start, windowTop, win, level, i + 21, sage);
    courses(out, F, 0, F.length, windowTop, top, 0, level, i + 23, buff);
    for (const [y0, y1, d] of [
      [30.24, 30.57, 0.18],
      [36.1, 36.33, 0.15],
      [37.64, 37.84, 0.15],
      [38.82, 39.08, 0.22],
      [39.07, 39.36, 0.28],
    ])
      if (level >= 2 || y0 > 38 || (level === 1 && y0 < 37))
        raised(out, 'trim', F, -0.035, F.length + 0.035, y0, y1, -0.025, d, dressing);
    if (level >= 2) {
      raised(out, 'trim', F, 0.08, 0.24, 30.76, 36.27, 0.005, 0.078, dressing);
      raised(out, 'trim', F, F.length - 0.26, F.length - 0.1, 30.76, 36.27, 0.005, 0.078, dressing);
    }
    if (level === 3) {
      for (let j = 0; j < 8; j++) {
        const q = ((j + 0.5) * F.length) / 8,
          w = 0.123;
        const a = F.P(q - w, 39.19, 0.305),
          b = F.P(q + w, 39.19, 0.305);
        tri(out, 'trim', a, b, F.P(q, 39.34, 0.306), shade(sage, tone(i, j)));
      }
    }
  }

  const conical =
    level < 2
      ? [
          [7.37, top],
          [0.21, 47.91],
        ]
      : [
          [7.37, top],
          [6.89, 39.92],
          [5.49, 41.58],
          [3.62, 43.77],
          [1.82, 45.99],
          [0.21, 47.91],
        ];
  const ring = conical.map(([r, y]) => drumRing(r).map((e) => p(e[0], y, e[1])));
  for (let k = 1; k < ring.length; k++)
    for (let i = 0; i < skirt.length; i++) {
      const j = (i + 1) % skirt.length;
      roofPanel(out, ring[k - 1][j], ring[k - 1][i], ring[k][i], ring[k][j], level, 13 + i);
    }
  if (level >= 2)
    lathe(
      out,
      'gold',
      xz(towerX, towerZ),
      [
        [47.89, 0.18, 0.18],
        [48.08, 0.3, 0.3],
        [48.29, 0.2, 0.2],
      ],
      10,
      gold,
    );
  const cross = side(towerX - 0.75, towerX + 0.75, towerZ, 1);
  raised(out, 'gold', cross, 0.703, 0.796, 47.84, 49.02, -0.051, 0.051, gold);
  raised(out, 'gold', cross, 0.21, 1.28, 48.55, 48.65, -0.04, 0.047, gold);
}

function build(out, level) {
  base(out);
  naveAndAisles(out, level);
  eastAndWest(out, level);
  westPortico(out, level);
  tower(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
