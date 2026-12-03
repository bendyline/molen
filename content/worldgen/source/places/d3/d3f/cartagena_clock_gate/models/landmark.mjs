import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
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
  mortar: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
  detail: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const { axis, front, shape } = site;
const TAU = Math.PI * 2;
const ochre = rgb('d5ae5c'),
  sienna = rgb('ac854e'),
  cream = rgb('e0ceab'),
  trim = rgb('e5d9bc');
const rubble = rgb('a49883'),
  foot = rgb('8a806e'),
  dark = rgb('49483e'),
  metal = rgb('8e7c4c'),
  clock = rgb('ddd7bf');
const shade = (c, t) => c.map((x) => Math.min(1, Math.max(0, x + t)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (p) => outwardRing(p.map(X));
const F = (a, b) => wallFace(X(a), X(b));
const panel = (out, slot, f, a, b, y, h, d, c) => {
  if (b - a > 1e-6 && h - y > 1e-6)
    quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, h, d), f.P(a, h, d), c);
};
const ribbon = (out, slot, f, a, b, width, d, c) =>
  quad4(
    out,
    slot,
    f.P(a[0], a[1] - width / 2, d),
    f.P(b[0], b[1] - width / 2, d),
    f.P(b[0], b[1] + width / 2, d),
    f.P(a[0], a[1] + width / 2, d),
    c,
  );
const prism = (out, slot, q, y, h, c, opts) => extrude(out, slot, ring(q), y, h, c, opts);
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const profile = (r, t, depth) =>
  roundArch(r.width / 2, t).map(([x, h]) => [r.v + x, r.spring + h * depth]);

function footways(out, tier) {
  const t = shape.wall,
    n = [5, 8, 12, 17][tier];
  const { field, city, lo, hi, eave } = t;
  for (const [lower, upper] of [
    [lo, false],
    [hi, true],
  ]) {
    const f = upper ? F([t.city, lower], [t.field, lower]) : F([t.field, lower], [t.city, lower]);
    panel(out, 'mortar', f, 0, f.length, t.base, eave, 0, rubble);
  }
  for (const [i, u] of [field, city].entries()) {
    const f = i === 0 ? F([u, hi], [u, lo]) : F([u, lo], [u, hi]);
    const paths = shape.arches
      .map((r) => ({ ...r, mouth: i === 0 ? r.field : r.city }))
      .sort((a, b) => (i === 0 ? b.mouth.v - a.mouth.v : a.mouth.v - b.mouth.v));
    const c = i === 0 ? rubble : ochre,
      slot = i === 0 ? 'mortar' : 'plaster';
    let at = 0;
    for (const { mouth: m, central } of paths) {
      const x0 = i === 0 ? hi - m.v : m.v - lo,
        half = m.width / 2,
        a = x0 - half,
        b = x0 + half;
      const cut = roundArch(half, n).map(([u, y]) => [x0 + u, y * m.rise + m.spring]);
      panel(out, slot, f, at, a, t.base, eave, 0, c);
      for (const [j, p] of cut.slice(0, -1).entries()) {
        const q = cut[j + 1];
        quad4(out, slot, f.P(...p), f.P(...q), f.P(q[0], eave), f.P(p[0], eave), c);
      }
      const steps = central && tier > 0 ? [0.13, 0.25, 0.392] : [0.12];
      for (const [k, spread] of steps.entries()) {
        const r = roundArch(half + spread, n),
          s = roundArch(half + spread + 0.107, n),
          d = 0.048 + k * 0.041;
        for (const [j, [x, y]] of r.slice(0, -1).entries()) {
          const [z, h] = r[j + 1],
            q = s[j],
            p = s[j + 1];
          quad4(
            out,
            'ashlar',
            f.P(x0 + x, y * m.rise + m.spring, d),
            f.P(x0 + z, h * m.rise + m.spring, d),
            f.P(x0 + p[0], p[1] * m.rise + m.spring, d),
            f.P(x0 + q[0], q[1] * m.rise + m.spring, d),
            shade(cream, ((j % 4) - 1) * 0.014),
          );
        }
        for (const q of [-1, 1]) {
          const v = x0 + q * (half + spread + 0.061);
          panel(out, 'ashlar', f, v - 0.047, v + 0.047, m.ground - 0.32, m.spring, d, cream);
        }
      }
      if (central && i === 0) {
        for (const b of [-1, 1]) {
          const x = x0 + b * (half + 0.91);
          fbox(
            out,
            'ashlar',
            f,
            x - 0.213,
            x + 0.223,
            m.ground - 0.42,
            eave + 0.045,
            -0.045,
            0.263,
            cream,
          );
          fbox(
            out,
            'ashlar',
            f,
            x - 0.299,
            x + 0.307,
            m.ground - 0.25,
            m.ground + 0.39,
            -0.064,
            0.348,
            cream,
          );
          fbox(
            out,
            'ashlar',
            f,
            x - 0.312,
            x + 0.3,
            eave - 0.412,
            eave - 0.168,
            -0.085,
            0.364,
            trim,
          );
        }
        fbox(
          out,
          'ashlar',
          f,
          x0 - half - 1.27,
          x0 + half + 1.27,
          eave - 0.258,
          eave + 0.083,
          -0.104,
          0.392,
          cream,
          { bottom: true },
        );
        if (tier > 0) {
          fbox(
            out,
            'ashlar',
            f,
            x0 - half - 1.29,
            x0 + half + 1.29,
            eave - 0.75,
            eave - 0.58,
            -0.024,
            0.214,
            trim,
            { bottom: true },
          );
          for (const b of [-1, 1]) {
            const x = x0 + b * (half + 0.63);
            fbox(
              out,
              'ashlar',
              f,
              x - 0.106,
              x + 0.114,
              m.ground - 0.27,
              eave - 0.53,
              -0.043,
              0.173,
              shade(cream, -0.075),
            );
          }
        }
      }
      at = b;
    }
    panel(out, slot, f, at, f.length, t.base, eave, 0, c);
    fbox(
      out,
      'ashlar',
      f,
      -0.015,
      f.length + 0.015,
      eave - 0.05,
      eave + 0.217,
      -0.164,
      0.104,
      shade(cream, -0.035),
      { bottom: true },
    );
    if (tier > 0 && i === 0) {
      const x = hi - shape.arches[1].field.v,
        lower = 4.9,
        upper = eave - 1.09;
      fbox(out, 'ashlar', f, x - 0.67, x + 0.67, lower, upper, -0.013, 0.119, shade(cream, -0.093));
      const leftEnd = x - 2.95,
        rightEnd = x + 2.95;
      fbox(
        out,
        'plinth',
        f,
        0.078,
        leftEnd,
        lower + 0.126,
        lower + 0.249,
        -0.01,
        0.067,
        shade(rubble, -0.055),
      );
      fbox(
        out,
        'plinth',
        f,
        rightEnd,
        f.length - 0.078,
        lower + 0.126,
        lower + 0.249,
        -0.01,
        0.067,
        shade(rubble, -0.055),
      );
      if (tier > 1)
        for (let j = 0; j < 9; j++)
          for (let k = 0; k < 56; k++) {
            const v = lo + 0.63 + k * 0.96 + (j % 2) * 0.42;
            if (
              v > hi - 0.4 ||
              shape.arches.some((p) => Math.abs(v - p.field.v) < p.field.width * 0.56 + 0.76)
            )
              continue;
            const cell = (j * 53 + k * 29 + k * k * 3) % 31;
            if (cell > 20) continue;
            const x = hi - v,
              w = 0.16 + (cell % 7) * 0.027,
              h = 0.06 + (cell % 4) * 0.026;
            const y = -0.41 + j * 0.742 + (cell % 5) * 0.085;
            panel(
              out,
              'plinth',
              f,
              x - w,
              x + w,
              y,
              y + h,
              0.012,
              shade(foot, ((cell % 8) - 3) * 0.021),
            );
          }
    }
    if (tier > 0 && i === 1)
      for (const r of shape.arches) {
        const x = r.city.v - lo,
          y = 5.91;
        fbox(out, 'detail', f, x - 0.085, x + 0.085, y, y + 0.273, -0.004, 0.137, dark);
        if (tier > 1) {
          fbox(
            out,
            'detail',
            f,
            x - 0.12,
            x + 0.12,
            y + 0.232,
            y + 0.344,
            0.084,
            0.169,
            shade(metal, -0.174),
          );
          panel(out, 'ashlar', f, x - 0.33, x + 0.33, y - 0.39, y - 0.15, 0.035, cream);
        }
      }
  }
  for (const pass of shape.arches) {
    const west = profile(pass.city, n, pass.city.rise),
      east = profile(pass.field, n, pass.field.rise);
    for (const [i, [v, y]] of west.slice(0, -1).entries()) {
      const [z, h] = west[i + 1],
        [x, b] = east[i],
        [q, a] = east[i + 1];
      quad4(
        out,
        'plinth',
        P(field, b, x),
        P(field, a, q),
        P(city, h, z),
        P(city, y, v),
        shade(foot, ((i % 4) - 1) * 0.023),
      );
      if (tier > 1 && i % 2 === 0) {
        const L = (city + field) * 0.5;
        quad4(
          out,
          'ashlar',
          P(L + 0.044, (y + b) * 0.5 - 0.018, (v + x) * 0.5),
          P(L + 0.044, (h + a) * 0.5 - 0.018, (z + q) * 0.5),
          P(L - 0.055, (h + a) * 0.5 - 0.017, (z + q) * 0.5),
          P(L - 0.055, (y + b) * 0.5 - 0.017, (v + x) * 0.5),
          shade(rubble, -0.072),
        );
      }
    }
    for (const side of [0, -1]) {
      const [v, y] = west.at(side),
        [w, h] = east.at(side);
      const q = [P(city, t.base, v), P(field, t.base, w), P(field, h, w), P(city, y, v)];
      quad4(out, 'mortar', ...(side === 0 ? q : q.toReversed()), shade(rubble, -0.13));
    }
  }
  prism(out, 'mortar', rect(city, field, lo, hi), eave - 0.085, eave + 0.053, rubble, {
    topSlot: 'plinth',
    topColor: shade(cream, -0.05),
  });
  if (tier > 0) {
    for (const [u, v] of [
      [field - 0.25, lo],
      [city + 0.29, hi],
    ]) {
      const f = v < 0 ? F([u, hi], [u, lo]) : F([u, lo], [u, hi]);
      fbox(
        out,
        'plinth',
        f,
        0.09,
        f.length - 0.09,
        eave + 0.064,
        eave + 0.49,
        -0.144,
        0.132,
        shade(rubble, -0.026),
      );
    }
  }
}

function dial(out, tier, f, u, y, r) {
  const n = tier === 0 ? 12 : tier === 1 ? 16 : 28;
  const at = (t, rad, offset) => f.P(u + rad * Math.cos(t), y + rad * Math.sin(t), offset);
  const q = Array.from({ length: n }, (_, i) => at((i * TAU) / n, r, 0.129));
  fan(out, 'detail', q, dark);
  for (let j = 0; j < n; j++) {
    const a = (j * TAU) / n,
      b = ((j + 1) * TAU) / n;
    quad4(
      out,
      'ashlar',
      at(a, r - 0.061, 0.133),
      at(a, r + 0.103, 0.133),
      at(b, r + 0.103, 0.133),
      at(b, r - 0.061, 0.133),
      trim,
    );
    if (tier > 1)
      quad4(
        out,
        'detail',
        at(a, r * 0.719, 0.142),
        at(a, r * 0.758, 0.142),
        at(b, r * 0.758, 0.142),
        at(b, r * 0.719, 0.142),
        clock,
      );
  }
  if (tier > 0) {
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12,
        w = 0.036;
      quad4(
        out,
        'detail',
        at(a - w, r * 0.773, 0.145),
        at(a - w, r * 0.89, 0.145),
        at(a + w, r * 0.89, 0.145),
        at(a + w, r * 0.773, 0.145),
        clock,
      );
    }
    for (const [a, d] of [
      [1.31, r * 0.55],
      [3.43, r * 0.69],
    ]) {
      const b = 0.063;
      quad4(
        out,
        'detail',
        at(a - b, r * 0.048, 0.154),
        at(a - b, d, 0.154),
        at(a + b, d, 0.154),
        at(a + b, r * 0.048, 0.154),
        clock,
      );
    }
  }
}

const oct = (r, x, z, n = 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) * TAU) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
function plinth(out, tier) {
  const t = shape.tower,
    g = shape.wall;
  const r = rect(t.baseCity, t.baseField, t.v - t.baseHalf, t.v + t.baseHalf);
  prism(out, 'plaster', r, g.eave, t.pedestal, ochre);
  const q = ring(r);
  for (const [i, p] of q.entries()) {
    const f = wallFace(p, q[(i + 1) % q.length]),
      mid = f.length * 0.5;
    fbox(
      out,
      'ashlar',
      f,
      -0.031,
      f.length + 0.031,
      t.pedestal - 0.461,
      t.pedestal - 0.236,
      -0.105,
      0.133,
      cream,
    );
    fbox(
      out,
      'ashlar',
      f,
      -0.041,
      f.length + 0.041,
      t.pedestal - 0.204,
      t.pedestal + 0.041,
      -0.156,
      0.192,
      trim,
      { bottom: true },
    );
    if (tier > 0) {
      for (const x of [0.19, 0.81])
        fbox(
          out,
          'plaster',
          f,
          f.length * x - 0.218,
          f.length * x + 0.214,
          g.eave + 0.28,
          t.pedestal - 0.475,
          -0.046,
          0.124,
          shade(ochre, -0.048),
        );
      const h = t.pedestal - 0.88;
      const isField = Math.abs(p[0] * axis[0] + p[1] * axis[1] - t.baseField) < 0.025;
      const next = q[(i + 1) % q.length];
      const oppositeEdge = Math.abs(next[0] * axis[0] + next[1] * axis[1] - t.baseField) < 0.025;
      const isCity =
        Math.abs(p[0] * axis[0] + p[1] * axis[1] - t.baseCity) < 0.025 &&
        Math.abs(next[0] * axis[0] + next[1] * axis[1] - t.baseCity) < 0.025;
      if (isField && oppositeEdge) {
        const crown = roundArch(mid - 0.388, tier === 1 ? 7 : 13).map(([x, y]) => [
          mid + x,
          h - 0.71 + y * 0.36,
        ]);
        const border = [
          [0.303, g.eave + 0.12],
          [f.length - 0.305, g.eave + 0.12],
          ...crown.toReversed(),
        ];
        fan(
          out,
          'ashlar',
          border.map((p) => f.P(...p, 0.139)),
          shade(cream, -0.112),
        );
        for (const [j, a] of crown.slice(0, -1).entries())
          ribbon(out, 'ashlar', f, a, crown[j + 1], 0.135, 0.181, trim);
        for (const x of [0.484, mid, f.length - 0.484])
          fbox(
            out,
            'ashlar',
            f,
            x - 0.068,
            x + 0.073,
            g.eave + 0.106,
            h - 0.569,
            0.129,
            0.211,
            shade(cream, -0.043),
          );
      }
      if (isCity) {
        for (const [top, rise] of [
          [h, 0.7],
          [h - 2.59, 1.01],
        ]) {
          const a = [0.081, top - 0.17],
            b = [mid, top + rise],
            c = [f.length - 0.08, top - 0.17];
          ribbon(out, 'ashlar', f, a, b, 0.174, 0.133, trim);
          ribbon(out, 'ashlar', f, b, c, 0.174, 0.133, trim);
        }
      }
      if (tier > 1) {
        const y = t.pedestal - 1.62;
        fbox(out, 'detail', f, mid - 0.28, mid + 0.28, y, y + 0.421, -0.002, 0.041, dark);
      }
    }
  }
}

function tieredTower(out, tier) {
  const t = shape.tower;
  const q = ring(oct(t.r1, t.u, t.v));
  const y = t.pedestal,
    top = t.clockTop;
  prism(out, 'plaster', oct(t.r1, t.u, t.v), y, top, ochre);
  for (const [i, p] of q.entries()) {
    const f = wallFace(p, q[(i + 1) % q.length]),
      m = f.length / 2;
    fbox(out, 'ashlar', f, -0.037, f.length + 0.043, y, y + 0.174, -0.058, 0.098, cream);
    fbox(out, 'ashlar', f, -0.041, f.length + 0.046, top - 0.24, top + 0.049, -0.084, 0.16, trim, {
      bottom: true,
    });
    if (i % 2 === 1) dial(out, tier, f, m, (y + top) * 0.5, t.dial);
    else if (tier > 0) {
      const w = 0.398,
        y0 = y + 0.23;
      const head = pointedArch(w, 1.16, tier === 1 ? 4 : 8).map(([x, h]) => [
        x + m,
        h + top - 1.84,
      ]);
      fan(
        out,
        'detail',
        [[m - w, y0], [m + w, y0], ...head.toReversed()].map((p) => f.P(...p, 0.032)),
        dark,
      );
      for (const [j, a] of head.slice(0, -1).entries())
        ribbon(out, 'ashlar', f, a, head[j + 1], 0.044, 0.053, trim);
      for (const a of [-1, 1])
        panel(out, 'ashlar', f, m + a * w - 0.051, m + a * w + 0.051, y0, top - 1.84, 0.054, trim);
      if (tier > 1)
        for (let j = 0; j < 11; j++) {
          const h = y0 + 0.118 + j * 0.245,
            v = w * Math.min(1, 1.1 - (h - (top - 1.84)) * 0.81);
          panel(out, 'ashlar', f, m - v, m + v, h, h + 0.066, 0.055, trim);
        }
    }
    if (tier > 0)
      for (const h of [0.044, 0.956])
        fbox(
          out,
          'ashlar',
          f,
          f.length * h - 0.079,
          f.length * h + 0.082,
          y + 0.12,
          top - 0.28,
          -0.02,
          0.074,
          trim,
        );
  }
  const inner = ring(oct(t.r2, t.u, t.v));
  prism(out, 'plaster', oct(t.r2, t.u, t.v), top, t.lanternTop, ochre);
  for (const [i, p] of inner.entries()) {
    const f = wallFace(p, inner[(i + 1) % inner.length]),
      m = f.length * 0.5;
    const a = pointedArch(0.291, 0.48, tier === 0 ? 2 : 5).map(([u, h]) => [
      m + u,
      h + t.lanternTop - 0.77,
    ]);
    const path = [[m - 0.291, top + 0.417], [m + 0.291, top + 0.417], ...a.toReversed()];
    fan(
      out,
      'detail',
      path.map((p) => f.P(...p, 0.026)),
      shade(sienna, -0.061),
    );
    if (tier > 0) {
      for (const [j, w] of a.slice(0, -1).entries())
        ribbon(out, 'ashlar', f, w, a[j + 1], 0.058, 0.052, trim);
      for (const x of [m - 0.291, m + 0.291])
        panel(
          out,
          'ashlar',
          f,
          x - 0.031,
          x + 0.031,
          top + 0.426,
          t.lanternTop - 0.77,
          0.053,
          cream,
        );
      if (tier > 1)
        for (let j = 0; j < 10; j++) {
          const h = top + 0.477 + j * 0.251,
            w = 0.273 * Math.min(1, 1.04 - (h - (t.lanternTop - 0.77)) * 0.95);
          panel(out, 'ashlar', f, m - w, m + w, h, h + 0.061, 0.05, trim);
        }
    }
    fbox(
      out,
      'ashlar',
      f,
      0.025,
      f.length - 0.026,
      t.lanternTop - 0.199,
      t.lanternTop + 0.071,
      -0.037,
      0.111,
      cream,
    );
    if (tier > 0)
      for (const v of [0.103, 0.897])
        fbox(
          out,
          'ashlar',
          f,
          v * f.length - 0.053,
          v * f.length + 0.058,
          top + 0.163,
          t.lanternTop - 0.253,
          -0.008,
          0.059,
          cream,
        );
  }
  const stops = [
    [t.lanternTop, t.r2 * 1.085],
    [t.lanternTop + 0.54, t.r3 * 1.28],
    [t.lanternTop + 2.93, t.r3 * 0.32],
    [t.peak, t.r3 * 0.116],
  ];
  for (const [j, [y, r]] of stops.slice(0, -1).entries()) {
    const [h, next] = stops[j + 1],
      one = oct(r, t.u, t.v),
      two = oct(next, t.u, t.v);
    for (const [i, p] of one.entries()) {
      const k = (i + 1) % one.length,
        a = one[k],
        b = two[k],
        c = two[i];
      quad4(
        out,
        j === 0 ? 'ashlar' : 'plaster',
        P(a[0], y, a[1]),
        P(p[0], y, p[1]),
        P(c[0], h, c[1]),
        P(b[0], h, b[1]),
        shade(j === 0 ? cream : ochre, ((i % 3) - 1) * 0.036),
      );
      if (tier > 0 && j === 1) {
        const f = F(a, p),
          m = f.length * 0.5;
        const crest = [
          [0.016, y - 0.042],
          [m, y + 0.793],
          [f.length - 0.016, y - 0.042],
        ];
        fan(
          out,
          'plaster',
          crest.map((q) => f.P(...q, 0.074)),
          ochre,
        );
        for (const [j, w] of crest.slice(0, -1).entries())
          ribbon(out, 'ashlar', f, w, crest[j + 1], 0.086, 0.103, trim);
        const blend = (p, q, n) => p.map((v, i) => v * (1 - n) + q[i] * n);
        const edge = (q) => P(...[q[0], y - 0.019, q[1]]);
        const tip = (q) => P(...[q[0], h + 0.03, q[1]]);
        quad4(
          out,
          'ashlar',
          edge(blend(p, a, 0.039)),
          edge(blend(p, a, 0.083)),
          tip(blend(c, b, 0.083)),
          tip(blend(c, b, 0.039)),
          trim,
        );
      }
    }
  }
  const topRing = oct(0.115, t.u, t.v, 6),
    point = P(t.u, t.peak + 0.38, t.v);
  for (const [i, [u, v]] of topRing.entries()) {
    const q = topRing[(i + 1) % topRing.length];
    tri(out, 'bronze', P(q[0], t.peak, q[1]), P(u, t.peak, v), point, metal);
  }
  const t0 = F([t.u - 0.019, t.v + 0.035], [t.u + 0.019, t.v + 0.035]);
  fbox(out, 'bronze', t0, 0, t0.length, t.peak + 0.31, t.peak + 0.705, -0.041, 0, metal);
  fbox(out, 'bronze', t0, -0.123, 0.161, t.peak + 0.47, t.peak + 0.518, -0.031, 0.012, metal);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  footways(out, tier);
  plinth(out, tier);
  tieredTower(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
