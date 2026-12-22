import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  footing: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  relief: { slot: 'trim', graph: 'stone_travertine', roughness: 0.94 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const P = (u, y, v) => [
  u * site.axis[0] + v * site.front[0],
  y,
  u * site.axis[1] + v * site.front[1],
];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const { towers, gate } = site.shape;
const limestone = rgb('b9ad92'),
  ashlar = rgb('cbbea4'),
  ochre = rgb('a89b80'),
  soil = rgb('a49879'),
  shadow = rgb('454035'),
  relief = rgb('d4c8ac');
const shade = (c, t) => c.map((v) => Math.max(0, Math.min(1, v + t)));
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const order = (p) => outwardRing(p.map(X));
const ring = (pts, mid, factor) => pts.map((q) => lerp(mid, q, factor));
const meshP = ([x, z], y) => [x, y, z];

function band(out, slot, a, b, y, h, c) {
  for (const [i, p] of a.entries()) {
    const j = (i + 1) % a.length;
    quad4(
      out,
      slot,
      meshP(p, y),
      meshP(a[j], y),
      meshP(b[j], h),
      meshP(b[i], h),
      shade(c, ((i % 4) - 1) * 0.015),
    );
  }
}
function lip(out, slot, a, b, y, c, underside = false) {
  for (const [i, p] of a.entries()) {
    const j = (i + 1) % a.length;
    const points = [meshP(p, y), meshP(a[j], y), meshP(b[j], y), meshP(b[i], y)];
    quad4(out, slot, ...(underside ? points.toReversed() : points), c);
  }
}
function corbel(out, F, x, top, w, depth, color) {
  const a = F.P(x - w, top - 0.94, 0.018),
    b = F.P(x + w, top - 0.94, 0.018),
    c = F.P(x + w * 1.27, top, depth),
    d = F.P(x - w * 1.27, top, depth);
  const aa = F.P(x - w, top - 0.94, -0.07),
    bb = F.P(x + w, top - 0.94, -0.07),
    cc = F.P(x + w * 1.27, top, -0.06),
    dd = F.P(x - w * 1.27, top, -0.06);
  quad4(out, 'ashlar', a, b, c, d, color);
  quad4(out, 'ashlar', aa, a, d, dd, shade(color, -0.044));
  quad4(out, 'ashlar', b, bb, cc, c, shade(color, -0.061));
  quad4(out, 'ashlar', aa, bb, b, a, shade(color, -0.087));
}
function cornice(out, F, start, end, top, detail) {
  fbox(out, 'ashlar', F, start, end, top - 0.16, top + 0.11, -0.064, 0.214, ashlar, {
    bottom: true,
  });
  if (detail)
    fbox(
      out,
      'ashlar',
      F,
      start + 0.029,
      end - 0.026,
      top + 0.105,
      top + 0.238,
      -0.039,
      0.148,
      shade(ashlar, 0.034),
    );
}
function slit(out, F, m, y, w, h, tier) {
  fbox(out, 'recess', F, m - w, m + w, y, y + h, -0.018, 0.017, shadow);
  if (tier > 1) {
    fbox(
      out,
      'ashlar',
      F,
      m - w - 0.039,
      m + w + 0.043,
      y - 0.09,
      y - 0.029,
      -0.025,
      0.079,
      ashlar,
    );
    fbox(
      out,
      'ashlar',
      F,
      m - w - 0.07,
      m + w + 0.076,
      y + h - 0.022,
      y + h + 0.091,
      -0.033,
      0.063,
      ashlar,
    );
  }
}
function crowns(out, t, tier) {
  const outline =
    tier < 2
      ? t.outline
      : t.outline.flatMap((p, i, a) => {
          const before = lerp(p, a[(i + a.length - 1) % a.length], 0.13),
            after = lerp(p, a[(i + 1) % a.length], 0.13);
          return [before, lerp(lerp(before, after, 0.5), p, 0.67), after];
        });
  const lower = order(outline),
    foot = order(ring(outline, t.center, 1.027));
  const middle = order(ring(outline, t.center, 0.982)),
    upper = order(ring(outline, t.center, 0.973));
  const rail = order(ring(outline, t.center, 1.081));
  const inner = order(ring(outline, t.center, 0.881));
  band(out, 'footing', foot, lower, t.base, 0.35, soil);
  band(out, 'limestone', lower, middle, 0.35, 4.01, limestone);
  band(out, 'limestone', middle, upper, 4.01, t.h - 0.52, limestone);
  const collar = order(ring(outline, t.center, 1.019));
  band(out, 'ashlar', upper, collar, t.h - 0.52, t.h + 0.16, ashlar);
  band(out, 'ashlar', collar, rail, t.h + 0.16, t.h + 0.23, ashlar);
  band(out, 'ashlar', rail, rail, t.h + 0.23, t.h + 0.57, ashlar);
  lip(out, 'ashlar', inner, rail, t.h + 0.57, shade(ashlar, 0.012));
  band(out, 'limestone', rail, rail, t.h + 0.57, t.h + 1.09, limestone);
  lip(out, 'ashlar', inner, rail, t.h + 1.09, ashlar);
  band(out, 'limestone', inner, inner, t.h + 1.09, t.h + 0.49, shade(limestone, 0.011));
  extrude(out, 'footing', inner, t.h + 0.38, t.h + 0.495, ochre, {
    topSlot: 'ashlar',
    topColor: shade(ashlar, -0.055),
  });
  const longRims = upper.map((p, i) => wallFace(p, upper[(i + 1) % upper.length]));
  const rimsLength = longRims.reduce((s, q) => s + q.length, 0);
  const brackets = Math.round(rimsLength / [1, 0.94, 0.71, 0.63][tier]);
  const separation = rimsLength / brackets;
  let station = 0,
    index = 0;
  for (const [i, p] of lower.entries()) {
    const next = (i + 1) % lower.length,
      f = wallFace(p, lower[next]),
      m = f.length * 0.5;
    const a = upper[i],
      b = upper[next],
      rim = wallFace(a, b),
      top = wallFace(rail[i], rail[next]);
    const localV = p[0] * site.front[0] + p[1] * site.front[1],
      nextV = lower[next][0] * site.front[0] + lower[next][1] * site.front[1];
    const field = (localV + nextV) * 0.5 < 0.12;
    if (field && top.length > 0.95)
      fbox(
        out,
        'ashlar',
        top,
        top.length * 0.095,
        top.length * 0.765,
        t.h + 1.08,
        t.h + 1.71,
        -0.545,
        0.024,
        shade(ashlar, ((i % 4) - 1) * 0.025),
        { bottom: false },
      );
    if (tier > 0) {
      for (const y of [3.62, 9.15]) {
        const edge = wallFace(middle[i], middle[next]);
        fbox(
          out,
          'ashlar',
          edge,
          0.001,
          edge.length - 0.001,
          y - 0.059,
          y + 0.064,
          -0.052,
          0.086,
          ashlar,
        );
        if (tier > 1)
          fbox(
            out,
            'ashlar',
            edge,
            0.006,
            edge.length - 0.008,
            y - 0.127,
            y - 0.086,
            -0.02,
            0.064,
            shade(ashlar, -0.029),
          );
      }
      while ((index + 0.39) * separation < station + rim.length) {
        corbel(
          out,
          rim,
          (index + 0.39) * separation - station,
          t.h + 0.11,
          0.154,
          0.475,
          shade(ashlar, ((index % 3) - 1) * 0.027),
        );
        index++;
      }
      station += rim.length;
      if (i % 3 === 1 && rim.length > 0.9)
        slit(out, rim, rim.length * 0.48, i % 2 === 0 ? 5.07 : 11.92, 0.225, 0.61, tier);
    }
    if (tier > 1 && f.length > 1.18) {
      for (let j = 0; j < 10; j++) {
        if ((i + j) % 4 === 0) continue;
        const x = m + ((j % 4) - 1.5) * Math.min(0.4, m * 0.3),
          y = 0.77 + j * 1.41,
          w = Math.min(0.18, m * 0.23);
        fbox(
          out,
          'footing',
          f,
          x - w,
          x + w,
          y,
          y + 0.11,
          -0.097,
          0.02,
          shade(ochre, ((j % 6) - 3) * 0.03),
        );
      }
    }
  }
}

function sculpture(out, f, m, y, tier) {
  const base = [
    [m - 1.04, y - 0.36],
    [m + 1.04, y - 0.36],
    [m + 1.04, y + 2.78],
    [m, y + 3.65],
    [m - 1.04, y + 2.78],
  ];
  fan(
    out,
    'relief',
    base.map((p) => f.P(...p, 0.101)),
    relief,
  );
  if (tier === 0) return;
  const inner = [
    [m - 0.88, y - 0.24],
    [m + 0.88, y - 0.24],
    [m + 0.88, y + 2.695],
    [m, y + 3.42],
    [m - 0.88, y + 2.695],
  ];
  for (const [i, a] of base.entries()) {
    const j = (i + 1) % base.length,
      b = base[j],
      c = inner[j],
      d = inner[i];
    quad4(
      out,
      'ashlar',
      f.P(...a, 0.127),
      f.P(...b, 0.127),
      f.P(...c, 0.185),
      f.P(...d, 0.185),
      ashlar,
    );
  }
  for (const [x, w, h] of [
    [m, 0.134, 0.92],
    [m - 0.52, 0.119, 0.64],
    [m + 0.52, 0.119, 0.64],
  ]) {
    const y0 = y + 1.02,
      points = [
        [x - w, y0],
        [x + w, y0],
        [x + w * 0.82, y0 + h * 0.56],
        [x + w * 0.4, y0 + h * 0.87],
        [x, y0 + h],
        [x - w * 0.4, y0 + h * 0.87],
        [x - w * 0.82, y0 + h * 0.56],
      ];
    fan(
      out,
      'relief',
      points.map((p) => f.P(...p, 0.178)),
      shade(relief, 0.08),
    );
    fbox(
      out,
      'relief',
      f,
      x - w * 0.77,
      x + w * 0.78,
      y0 - 0.11,
      y0 + 0.027,
      0.104,
      0.144,
      shade(relief, -0.078),
    );
  }
  for (const x of [m - 0.55, m, m + 0.55]) {
    const k = y + 0.27,
      w = 0.189,
      shield = [
        [x - w, k + 0.55],
        [x - w * 0.83, k + 0.215],
        [x, k + 0.024],
        [x + w * 0.83, k + 0.215],
        [x + w, k + 0.55],
      ];
    fan(
      out,
      'relief',
      shield.map((p) => f.P(...p, 0.181)),
      shade(relief, -0.082),
    );
    if (tier > 1) {
      fbox(out, 'relief', f, x - 0.035, x + 0.035, k + 0.16, k + 0.51, 0.144, 0.205, ashlar);
      fbox(out, 'relief', f, x - 0.123, x + 0.121, k + 0.326, k + 0.385, 0.144, 0.205, ashlar);
    }
  }
}

function gatehouse(out, tier) {
  const { lo, hi, sea, city, base, h } = gate,
    n = [7, 11, 16, 22][tier],
    arch = roundArch;
  const outline = [
    [lo, sea.v],
    [hi, sea.v],
    [hi, city.v],
    [lo, city.v],
  ];
  const mouths = [sea, city].map((end, i) => {
    const f = i === 0 ? F([hi, end.v], [lo, end.v]) : F([lo, end.v], [hi, end.v]),
      m = i === 0 ? hi - end.u : end.u - lo;
    const curve = arch(end.width / 2, n).map(([x, y]) => [m + x, end.spring + y * end.rise]);
    fbox(out, 'limestone', f, 0, curve[0][0], base, h, -0.038, 0, limestone);
    fbox(out, 'limestone', f, curve.at(-1)[0], f.length, base, h, -0.038, 0, limestone);
    for (const [j, a] of curve.slice(0, -1).entries()) {
      const b = curve[j + 1];
      quad4(out, 'limestone', f.P(...a), f.P(...b), f.P(b[0], h), f.P(a[0], h), limestone);
    }
    const outer = arch(end.width / 2 + (i === 0 ? 0.229 : 0.326), n).map(([x, y]) => [
      m + x,
      end.spring + y * end.rise,
    ]);
    for (const [j, a] of curve.slice(0, -1).entries()) {
      const b = curve[j + 1],
        c = outer[j + 1],
        d = outer[j];
      quad4(
        out,
        'ashlar',
        f.P(...a, 0.071),
        f.P(...b, 0.071),
        f.P(...c, 0.071),
        f.P(...d, 0.071),
        shade(ashlar, ((j % 4) - 1) * 0.027),
      );
    }
    for (const x of [-1, 1]) {
      const w = end.width / 2;
      const center = m + x * (w + 0.105);
      fbox(
        out,
        'ashlar',
        f,
        center - 0.104,
        center + 0.104,
        end.ground - 0.38,
        end.spring + 0.08,
        -0.04,
        0.071,
        ashlar,
      );
    }
    cornice(out, f, 0.031, f.length - 0.029, h, tier > 0);
    if (tier > 0) {
      for (let j = 0; j < Math.floor(f.length / 0.63); j++)
        corbel(out, f, 0.361 + j * 0.628, h - 0.17, 0.127, 0.209, ashlar);
      if (i === 1)
        cornice(
          out,
          f,
          0.05,
          f.length - 0.053,
          end.spring + end.width * end.rise * 0.56 + 0.48,
          tier > 1,
        );
    }
    if (i === 0) {
      sculpture(out, f, m, 5.22, tier);
      if (tier > 0) slit(out, f, m - 0.134, 10.49, 0.076, 0.412, tier);
    }
    return arch(end.width / 2, n).map(([x, y]) => P(end.u + x, end.spring + y * end.rise, end.v));
  });
  const [start, end] = mouths;
  for (const [i, p] of start.slice(0, -1).entries()) {
    const q = start[i + 1],
      r = end[i + 1],
      s = end[i];
    quad4(out, 'footing', p, q, r, s, shade(soil, ((i % 5) - 2) * 0.021));
    if (tier > 1 && i % 2 === 0) {
      const a = lerp(p, s, 0.39),
        b = lerp(q, r, 0.39),
        c = lerp(q, r, 0.423),
        d = lerp(p, s, 0.423);
      quad4(
        out,
        'ashlar',
        ...[a, b, c, d].map((v) => [v[0], v[1] - 0.014, v[2]]),
        shade(ochre, -0.041),
      );
    }
  }
  for (const i of [0, -1]) {
    const p = start.at(i),
      q = end.at(i),
      a = [p[0], base, p[2]],
      b = [q[0], base, q[2]];
    quad4(out, 'footing', ...(i === 0 ? [a, p, q, b] : [b, q, p, a]), shade(soil, -0.039));
  }
  extrude(out, 'limestone', order(outline), h - 0.129, h + 0.057, limestone, {
    topSlot: 'ashlar',
    topColor: ashlar,
  });
  const f = F([hi, sea.v], [lo, sea.v]);
  for (let i = 0; i < 4; i++) {
    const x = (i * f.length) / 4 + 0.023,
      w = f.length * 0.141;
    fbox(out, 'limestone', f, x, x + w, h + 0.07, h + 0.85, -0.41, 0.06, limestone);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const t of towers) crowns(out, t, tier);
  gatehouse(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
