import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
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
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
  cap: { slot: 'trim', graph: 'brick_glazed', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  mullion: { slot: 'trim', graph: 'plaster_lime', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.62 },
  connector: { slot: 'window', graph: 'glass_frit_triangular', roughness: 0.68 },
};

const { axis, front, shape } = site;
const brick = rgb('aa775b'),
  dark = rgb('554237'),
  gold = rgb('bd987e'),
  wet = rgb('918171'),
  terracotta = rgb('b37152');
const green = rgb('576b58'),
  warm = rgb('9a866e'),
  glass = rgb('626c68'),
  pale = rgb('c8c0ab'),
  plank = rgb('745e50');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const ring = (q) => outwardRing(q.map(X));
const prism = (out, slot, q, lo, hi, c, opts) => extrude(out, slot, ring(q), lo, hi, c, opts);
const panel = (out, slot, f, a, b, lo, hi, d, c) => {
  if (b - a > 1e-5 && hi - lo > 1e-5)
    quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
};
const mix = (a, b, t) => a + (b - a) * t;
const M = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const up = (out, slot, q, c) => {
  const [a, b, d] = q;
  const signed = cross([b[0] - a[0], b[2] - a[2]], [d[0] - a[0], d[2] - a[2]]);
  fan(out, slot, signed > 0 ? q.toReversed() : q, c);
};

function windowOpening(out, tier, f, { x, w, y, h, style }, top, c) {
  const a = x - w / 2,
    b = x + w / 2,
    rise = Math.min(w * 0.37, h * 0.37),
    spring = y + h - rise,
    depth = style === 'loading' ? 0.31 : 0.204;
  const segments = tier < 2 ? 3 : 7,
    scale = (rise * 2) / w;
  const arc = roundArch(w / 2, segments).map(([u, z]) => [x + u, spring + z * scale]);
  const arc2 = roundArch(w / 2 + 0.075, segments).map(([u, z]) => [
    x + u,
    spring + z * scale + 0.068,
  ]);
  const points = [[a, y], [b, y], ...arc.toReversed()];
  const surface = style === 'loading' ? 'wood' : 'glass';
  const color =
    style === 'loading' ? green : style === 'retail' ? dark : style === 'gate' ? plank : glass;
  fan(
    out,
    surface,
    points.map(([u, y]) => f.P(u, y, -depth)),
    color,
  );
  for (const [i, p] of arc.slice(0, -1).entries()) {
    const q = arc[i + 1];
    const r = arc2[i],
      s = arc2[i + 1];
    quad4(out, 'brick', f.P(...p), f.P(...q), f.P(q[0], top), f.P(p[0], top), c);
    quad4(out, 'cap', f.P(...p, 0.018), f.P(...q, 0.018), f.P(...s, 0.018), f.P(...r, 0.018), gold);
  }
  for (const [i, p] of points.entries()) {
    const q = points[(i + 1) % points.length];
    quad4(
      out,
      'brick',
      f.P(...p),
      f.P(...q),
      f.P(...q, -depth),
      f.P(...p, -depth),
      tint(c, -0.105),
    );
  }
  if (tier > 1) {
    const y1 = spring - 0.027;
    for (const t of style === 'retail' ? [0.27, 0.52, 0.76] : [0.32, 0.67]) {
      const u = a + w * t;
      panel(
        out,
        style === 'loading' ? 'wood' : 'mullion',
        f,
        u - 0.024,
        u + 0.024,
        y + 0.025,
        y1,
        -depth + 0.009,
        style === 'loading' ? tint(green, -0.1) : pale,
      );
    }
    if (style !== 'loading')
      for (const t of [0.28, 0.59, 0.83]) {
        const t0 = y + (y1 - y) * t;
        panel(
          out,
          'mullion',
          f,
          a + 0.012,
          b - 0.012,
          t0 - 0.024,
          t0 + 0.024,
          -depth + 0.017,
          pale,
        );
      }
    fbox(out, 'stone', f, a - 0.04, b + 0.04, y - 0.062, y + 0.006, -0.078, 0.069, wet);
  }
}

function band(out, tier, f, o, c) {
  let begin = 0;
  for (const z of o.openings) {
    const a = z.x - z.w / 2,
      b = z.x + z.w / 2;
    panel(out, 'brick', f, begin, a, o.y0, o.y1, 0, c);
    panel(out, 'brick', f, a, b, o.y0, z.y, 0, c);
    windowOpening(out, tier, f, z, o.y1, c);
    begin = b;
  }
  panel(out, 'brick', f, begin, f.length, o.y0, o.y1, 0, c);
}

function storeFront(out, tier, f, p, index, side) {
  const color = tint(brick, p.paint + (side === 0 ? -0.024 : 0.016));
  const e = p.eave;
  const faceWidth = f.length;
  const front = side === 0;
  if (index === 0) {
    if (!front) panel(out, 'brick', f, 0, faceWidth, p.arcadeTop, e, 0, color);
    else {
      panel(out, 'stone', f, 0, faceWidth, shape.bottom, p.arcadeTop, 0.013, wet);
      if (tier > 0)
        for (const t of [0.2, 0.5, 0.8]) {
          const x = faceWidth * t,
            w = 0.9,
            y = 0.39,
            h = 0.81;
          const profile = roundArch(w * 0.5, 5).map(([a, b]) => [x + a, y + h + b * 0.72]);
          fan(
            out,
            'glass',
            [[x - w / 2, y], [x + w / 2, y], ...profile.toReversed()].map(([u, v]) =>
              f.P(u, v, 0.019),
            ),
            dark,
          );
          const coping = roundArch(w * 0.5 + 0.097, 5);
          for (const [j, p] of profile.slice(0, -1).entries()) {
            const b = profile[j + 1],
              q = coping[j],
              r = coping[j + 1];
            quad4(
              out,
              'cap',
              f.P(...p, 0.036),
              f.P(...b, 0.036),
              f.P(x + r[0], y + h + r[1] * 0.72, 0.036),
              f.P(x + q[0], y + h + q[1] * 0.72, 0.036),
              gold,
            );
          }
        }
      const x = faceWidth * 0.25,
        z = faceWidth * 0.75;
      band(
        out,
        tier,
        f,
        {
          y0: p.arcadeTop,
          y1: e,
          openings: [x, z].map((x) => ({
            x,
            w: faceWidth * 0.365,
            y: p.arcadeTop + 0.37,
            h: e - p.arcadeTop - 0.64,
            style: 'retail',
          })),
        },
        color,
      );
    }
  } else {
    let y = shape.bottom;
    const rows =
      tier === 0 ? [] : front ? p.rows : tier === 1 ? p.rearRows.slice(0, 1) : p.rearRows;
    for (const [j, row] of rows.entries()) {
      const settings = Array.from({ length: row.count }, (_, k) => {
        const x = (faceWidth * (k + 0.5)) / row.count;
        const style = row.loading?.includes(k)
          ? 'loading'
          : row.gate?.includes(k)
            ? 'gate'
            : front
              ? 'pane'
              : 'loading';
        return {
          x,
          w:
            (faceWidth / row.count) * (style === 'gate' ? 0.68 : style === 'loading' ? 0.55 : 0.48),
          y: row.sill,
          h: row.height,
          style,
        };
      });
      const y1 =
        j === rows.length - 1
          ? e
          : Math.max(row.sill + row.height + 0.31, (rows[j + 1].sill + row.sill + row.height) / 2);
      band(out, tier, f, { y0: y, y1, openings: settings }, color);
      if (tier > 1 && j < rows.length - 1) {
        panel(
          out,
          'cap',
          f,
          0.082,
          faceWidth - 0.078,
          y1 - 0.095,
          y1 - 0.04,
          0.026,
          tint(gold, -0.113),
        );
      }
      y = y1;
    }
    if (rows.length === 0) panel(out, 'brick', f, 0, faceWidth, shape.bottom, e, 0, color);
  }
  const p0 = p.frontGable ?? p.gable;
  const h = front ? p0 : (p.rearGable ?? p.gable);
  for (const [j, [u, y]] of h.slice(0, -1).entries()) {
    const [v, z] = h[j + 1];
    if (v - u > 0.00001 && (y - e > 0.00001 || z - e > 0.00001)) {
      if (y - e < 0.00001)
        tri(
          out,
          'brick',
          f.P(u * faceWidth, e),
          f.P(v * faceWidth, e),
          f.P(v * faceWidth, z),
          color,
        );
      else if (z - e < 0.00001)
        tri(
          out,
          'brick',
          f.P(u * faceWidth, e),
          f.P(v * faceWidth, e),
          f.P(u * faceWidth, y),
          color,
        );
      else
        quad4(
          out,
          'brick',
          f.P(u * faceWidth, e),
          f.P(v * faceWidth, e),
          f.P(v * faceWidth, z),
          f.P(u * faceWidth, y),
          color,
        );
    }
    const t = 0.095;
    if (v - u > 0.00001)
      quad4(
        out,
        'cap',
        f.P(u * faceWidth, y - t, 0.034),
        f.P(v * faceWidth, z - t, 0.034),
        f.P(v * faceWidth, z, 0.034),
        f.P(u * faceWidth, y, 0.034),
        gold,
      );
    if (tier > 0)
      quad4(
        out,
        'cap',
        f.P(v * faceWidth, z, 0.034),
        f.P(u * faceWidth, y, 0.034),
        f.P(u * faceWidth, y, -0.21),
        f.P(v * faceWidth, z, -0.21),
        wet,
      );
  }
  if (tier > 0) {
    for (const [j, a] of (front ? p.attic : p.attic.slice(0, 2)).entries()) {
      const columns = a.n;
      for (let i = 0; i < columns; i++) {
        const x = faceWidth * 0.5 + (i - (columns - 1) / 2) * faceWidth * a.spread;
        const w = Math.min(faceWidth * 0.15, 0.76),
          y = a.y,
          h0 = a.h ?? 0.91;
        const a0 = roundArch(w / 2, tier === 1 ? 3 : 5).map(([r, q]) => [
          x + r,
          y + h0 - w * 0.21 + q * 0.44,
        ]);
        fan(
          out,
          a.shutter ? 'wood' : 'glass',
          [[x - w / 2, y], [x + w / 2, y], ...a0.toReversed()].map(([x, y]) => f.P(x, y, 0.014)),
          a.shutter ? green : dark,
        );
        if (tier > 1) {
          const a1 = roundArch(w / 2 + 0.08, 5);
          for (const [k, p] of a0.slice(0, -1).entries()) {
            const b = a0[k + 1],
              a = a1[k],
              z = a1[k + 1];
            quad4(
              out,
              'cap',
              f.P(...p, 0.026),
              f.P(...b, 0.026),
              f.P(x + z[0], y + h0 + z[1] * 0.44, 0.026),
              f.P(x + a[0], y + h0 + a[1] * 0.44, 0.026),
              tint(gold, (j % 2) * 0.012),
            );
          }
        }
      }
    }
  }
}

function clayRoof(out, tier, p, index) {
  const { E0, E1, W0, W1 } = p.corners;
  const east = M(E0, E1, 0.5),
    west = M(W0, W1, 0.5);
  const ridge = p.ridge,
    e = p.eave;
  const eE = P(east[0], ridge, east[1]),
    wE = P(west[0], ridge, west[1]);
  for (const [i, [a, b]] of [
    [E0, W0],
    [E1, W1],
  ].entries()) {
    const q = [P(a[0], e, a[1]), P(b[0], e, b[1]), wE, eE];
    up(out, 'roof', q, tint(terracotta, p.paint + (i === 0 ? 0.037 : -0.032)));
    if (tier > 1 && ((index === 3 && i === 1) || (index === 4 && i === 0))) {
      const lo = index === 3 ? 0.385 : 0.43,
        hi = index === 3 ? 0.671 : 0.687;
      const point = (l, t) => {
        const [x, y, z] = M(M(q[0], q[1], l), M(q[3], q[2], l), t);
        return [x, y + 0.027, z];
      };
      up(
        out,
        'connector',
        [point(lo, 0.03), point(hi, 0.03), point(hi, 0.56), point(lo, 0.56)],
        pale,
      );
      for (const t of [0.039, 0.2, 0.38, 0.552])
        up(
          out,
          'mullion',
          [point(lo, t), point(hi, t), point(hi, t + 0.01), point(lo, t + 0.01)].map(
            ([x, y, z]) => [x, y + 0.019, z],
          ),
          pale,
        );
      for (const k of [0.0, 0.23, 0.46, 0.72, 0.98]) {
        const l = mix(lo, hi, k);
        up(
          out,
          'mullion',
          [point(l, 0.03), point(l + 0.004, 0.03), point(l + 0.004, 0.56), point(l, 0.56)].map(
            ([x, y, z]) => [x, y + 0.02, z],
          ),
          pale,
        );
      }
    }
    if (tier > 1)
      for (let j = 1; j <= (tier === 2 ? 5 : 9); j++) {
        const t = j / (tier === 2 ? 6 : 10),
          p0 = M(q[0], q[3], t),
          p1 = M(q[1], q[2], t),
          p2 = M(q[1], q[2], t + 0.012),
          p3 = M(q[0], q[3], t + 0.012);
        up(
          out,
          'roof',
          [p0, p1, p2, p3].map(([u, y, v]) => [u, y + 0.022, v]),
          tint(terracotta, ((j % 3) - 1) * 0.039),
        );
      }
    if (tier > 0) {
      const f = F(a, b);
      fbox(out, 'cap', f, 0, f.length, e - 0.098, e + 0.015, -0.025, 0.066, tint(gold, -0.047));
    }
  }
  if (index === 5 && tier > 1) {
    for (const s of [0.23, 0.42, 0.59, 0.75]) {
      const center = M(E1, W1, s),
        g = M(center, M(east, west, s), 0.22);
      const cut = F([g[0] - 0.444, g[1] + 0.028], [g[0] + 0.444, g[1] + 0.028]);
      const hh = e + (ridge - e) * 0.22;
      panel(out, 'brick', cut, 0, cut.length, hh - 0.09, hh + 0.69, 0, gold);
      panel(out, 'glass', cut, 0.12, cut.length - 0.12, hh + 0.04, hh + 0.55, 0.017, glass);
      const crown = cut.P(cut.length * 0.5, hh + 1.14, -0.051);
      const reach = cut.P(cut.length * 0.5, hh + 1.14, -0.97);
      for (const x of [0, cut.length])
        up(
          out,
          'roof',
          [cut.P(x, hh + 0.62, 0.062), cut.P(x, hh + 0.62, -1.07), reach, crown],
          terracotta,
        );
    }
  }
}

function waterFront(out, tier, p, index) {
  const { E0, E1, W0, W1 } = p.corners;
  const supported = tint(brick, p.paint - 0.063);
  for (const [a, b] of [
    [E0, W0],
    [W1, E1],
  ]) {
    const f = F(a, b);
    if (index > 0) panel(out, 'brick', f, 0, f.length, shape.bottom, p.eave, 0, supported);
    else panel(out, 'brick', f, 0, f.length, p.arcadeTop, p.eave, 0, supported);
  }
  if (index === 0) {
    for (const r of shape.arcadeLower) prism(out, 'brick', r, shape.bottom, p.arcadeTop, supported);
    prism(out, 'brick', [W0, W1, E1, E0], p.arcadeTop, p.arcadeTop + 0.043, tint(brick, -0.147), {
      top: false,
      bottom: true,
    });
  }
  storeFront(out, tier, F(E1, E0), p, index, 0);
  storeFront(out, tier, F(W0, W1), p, index, 1);
  clayRoof(out, tier, p, index);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const [i, p] of shape.bays.entries()) waterFront(out, tier, p, i);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
