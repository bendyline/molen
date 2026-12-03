import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.97 },
  earth: { slot: 'trim', graph: 'earth_rammed', roughness: 0.98 },
};
const { axis, front, shape, grade } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xy = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const rect = (u, v, a, b) =>
  outwardRing(
    [
      [u - a, v - b],
      [u + a, v - b],
      [u + a, v + b],
      [u - a, v + b],
    ].map(xy),
  );
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const rough = rgb('a77455'),
  shade = rgb('8c684d'),
  patina = rgb('976848'),
  ochre = rgb('c2926d'),
  pale = rgb('c6a07e');
const face = (o, k, points, c, reverse = false) =>
  quad4(o, k, ...(reverse ? points.toReversed() : points), c);
const wall = (o, k, F, a, b, y, h, d, c, reverse = false) =>
  face(o, k, [F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d)], c, reverse);
const F = ({ from, to }) => {
  const a = xy(from),
    b = xy(to),
    vector = b.map((v, j) => v - a[j]);
  return { plane: facade(a, vector), length: Math.hypot(...vector) };
};

function damageStrip(o, tier, s, m) {
  const { plane, length } = F(s);
  const w = s.halfWidth ?? 0.305,
    h = s.height ?? 1.56,
    foot = -0.68;
  const n = tier === 0 ? 2 : tier === 1 ? 6 : tier === 2 ? 12 : 17;
  let last;
  for (let k = 0; k <= n; k++) {
    const t = k / n,
      u = t * length;
    const wave = k % 3 === 0 ? 0.058 : -0.041;
    const v = w + (((k * 17 + m) % 11) - 5) * 0.009;
    const y = h + 0.11 * Math.sin(t * Math.PI * 2.7 + m) + wave;
    const crest = y + (k % 5 === 3 ? 0.16 : -0.055) - (s.crumble ?? 0.15) * t;
    const section = [
      plane.P(u, foot, v),
      plane.P(u, foot, -v),
      plane.P(u, crest, -v + 0.021),
      plane.P(u, y, v - 0.018),
    ];
    if (last) {
      const tone = tint(rough, (((k * 71 + m) % 9) - 4) * 0.012);
      quad4(o, 'stone', last[0], section[0], section[3], last[3], tone);
      quad4(o, 'stone', section[1], last[1], last[2], section[2], tint(tone, -0.023));
      quad4(o, 'trim', last[3], section[3], section[2], last[2], tint(ochre, ((k % 4) - 2) * 0.01));
    } else quad4(o, 'stone', ...section.toReversed(), shade);
    if (k === n) quad4(o, 'stone', ...section, shade);
    last = section;
  }
}

function pierCourse(o, tier, plane, lines, w, datum, slot, c, t) {
  const [l, r] = lines;
  if (tier < 2) return;
  for (const sign of [-1, 1]) {
    const n = tier === 2 ? 3 : 6;
    for (let i = 0; i < n; i++) {
      const x = datum + mix(l, r, (i + 0.28) / n),
        b = x + 0.09 + (i % 3) * 0.065;
      const y = 0.22 + ((i * 17 + t * 3) % 11) * 0.126;
      if (b >= datum + r - 0.025) continue;
      const d = (w + 0.014) * sign;
      wall(
        o,
        slot,
        plane,
        x,
        b,
        y,
        y + 0.1 + (i % 3) * 0.025,
        d,
        tint(c, ((i % 3) - 1) * 0.032),
        sign < 0,
      );
    }
  }
}
function arcade(o, tier, row, index) {
  if (!row.bays) {
    damageStrip(o, tier, row, index);
    return;
  }
  const { plane, length } = F(row),
    w = row.halfWidth ?? 0.318;
  const n = row.bays,
    bay = length / n,
    foot = -0.63;
  const segments = tier === 0 ? 2 : tier === 1 ? 5 : tier === 2 ? 8 : 10;
  const capAt = (x) =>
    row.height +
    (tier ? 0.135 * Math.sin(x * 0.73 + index) + 0.072 * Math.sin(x * 2 + index * 3) : 0);
  const base = (u) => [
    plane.P(u, foot, w),
    plane.P(u, foot, -w),
    plane.P(u, capAt(u), -w),
    plane.P(u, capAt(u), w),
  ];
  quad4(o, 'stone', ...base(0).toReversed(), shade);
  quad4(o, 'stone', ...base(length), shade);
  for (let i = 0; i < n; i++) {
    const u = bay * (i + 0.5),
      half = Math.min(0.839, bay * (0.282 + (((i * 7 + index) % 5) - 2) * 0.011));
    const spring = row.spring + (((i * 13 + index) % 7) - 3) * 0.037;
    const rise = half * (0.86 + (((i * 17 + index) % 5) - 2) * 0.036) * (tier === 0 ? 1.18 : 1);
    const color = tint(rough, (((i * 17 + index * 11) % 9) - 4) * 0.019);
    const arch = roundArch(half, segments).map(([x, y]) => [u + x, spring + (y * rise) / half]);
    const start = bay * i,
      end = bay * (i + 1);
    const sides = [
      [start, arch[0][0]],
      [arch.at(-1)[0], end],
    ];
    const slab = (a, b, lo, hi, d, c, side) =>
      face(
        o,
        'stone',
        [plane.P(a, lo, d), plane.P(b, hi, d), plane.P(b, capAt(b), d), plane.P(a, capAt(a), d)],
        c,
        side,
      );
    for (const d of [-w, w]) {
      for (const [a, b] of sides) slab(a, b, foot, foot, d, color, d < 0);
      for (let k = 0; k < arch.length - 1; k++) {
        const [a, y] = arch[k],
          [b, h] = arch[k + 1];
        slab(a, b, y, h, d, color, d < 0);
        if (tier > 0) {
          const ring = [
            plane.P(a, y, d * 1.039),
            plane.P(b, h, d * 1.039),
            plane.P(u + (b - u) * 1.086, h + 0.066, d * 1.039),
            plane.P(u + (a - u) * 1.086, y + 0.066, d * 1.039),
          ];
          face(o, 'trim', ring, tint(ochre, (((k * 3 + i) % 5) - 2) * 0.019), d < 0);
        }
      }
    }
    if (tier > 0) {
      const form = [[u - half, foot], ...arch, [u + half, foot]];
      for (let j = 0; j < form.length - 1; j++) {
        const [a, y] = form[j],
          [b, h] = form[j + 1];
        quad4(
          o,
          'stone',
          plane.P(a, y, -w),
          plane.P(b, h, -w),
          plane.P(b, h, w),
          plane.P(a, y, w),
          tint(patina, ((j % 5) - 2) * 0.012),
        );
      }
    }
    const top = (p, q) =>
      quad4(
        o,
        'trim',
        plane.P(p, capAt(p), w),
        plane.P(q, capAt(q), w),
        plane.P(q, capAt(q), -w),
        plane.P(p, capAt(p), -w),
        ochre,
      );
    if (tier > 0) {
      const cuts = [start, ...arch.map(([x]) => x), end];
      for (let j = 0; j < cuts.length - 1; j++) top(cuts[j], cuts[j + 1]);
    } else top(start, end);
    for (const [a, b] of sides) pierCourse(o, tier, plane, [a - u, b - u], w, u, 'stone', color, i);
  }
}

function tape(out, grade) {
  const { x, z, base } = grade;
  const p = ([a, y, b]) => [a, y + x * a + z * b + base, b];
  const n = ([a, y, b]) => {
    const v = [a - x * y, y, b - z * y],
      d = Math.hypot(...v);
    return v.map((q) => q / d);
  };
  return {
    addTriangle: (slot, ref, pts, dir, uv, color) =>
      out.addTriangle(slot, ref, pts.map(p), n(dir), uv, color),
    addQuad: (slot, ref, pts, dir, uv, color) =>
      out.addQuad(slot, ref, pts.map(p), n(dir), uv, color),
    addConvexPolygon: (slot, ref, pts, dir, uv, color) =>
      out.addConvexPolygon(slot, ref, pts.map(p), n(dir), uv, color),
  };
}
function minaret(o, tier, m) {
  const [u, v] = m.center,
    half = m.halfWidth;
  const y = m.height;
  const rows = [
    { height: -0.7, r: half + 0.06 },
    { height: 0.69, r: half },
    { height: 3.15, r: half - 0.055 },
    { height: y - 0.44, r: half - 0.098 },
  ];
  const rings = rows.map(({ height, r }) => ({ height, points: rect(u, v, r, r) }));
  for (let j = 0; j < rings.length - 1; j++) {
    const p = rings[j],
      q = rings[j + 1];
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4,
        c = tint(rough, (((i * 13 + j * 7) % 9) - 4) * 0.019);
      const [a, b] = [p.points[i], p.points[k]],
        [x, z] = [q.points[i], q.points[k]];
      const h = ([x, z], y) => [x, y, z];
      const s0 = h(a, p.height),
        s1 = h(b, p.height),
        t0 = h(x, q.height),
        t1 = h(z, q.height);
      face(o, 'stone', [s0, s1, t1, t0], c);
      if (tier > 1) {
        const G = wallFace(p.points[i], p.points[k]);
        for (let l = 0; l < (tier > 2 ? 7 : 4); l++) {
          const a = 0.37 + ((l * 133 + j * 17) % 242) * 0.012;
          const b = a + 0.17 + (l % 3) * 0.09;
          const y = p.height + ((q.height - p.height) * (l + 0.39)) / (tier > 2 ? 8 : 5);
          const d = 0.009 - (y - p.height) * 0.028;
          wall(
            o,
            'stone',
            G,
            a,
            b,
            y,
            y + 0.075 + (l % 3) * 0.031,
            d,
            tint(c, ((l % 3) - 1) * 0.024),
          );
        }
      }
    }
  }
  extrude(o, 'trim', rect(u, v, half - 0.02, half - 0.02), y - 0.61, y - 0.43, ochre, {
    bottom: true,
  });
  const top = rect(u, v, half - 0.082, half - 0.082),
    inner = rect(u, v, half - 0.44, half - 0.44);
  extrude(o, 'stone', top, y - 0.44, y - 0.21, rough, { topSlot: 'earth', topColor: shade });
  extrude(o, 'stone', top, y - 0.23, y + 0.158, rough, {
    holes: [inner],
    topSlot: 'trim',
    topColor: pale,
  });
  for (const [i, [a, b]] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].entries()) {
    const p = u + (half - 0.29) * a,
      q = v + (half - 0.29) * b;
    const first = y + 0.12 + (((i * 17) % 7) - 3) * 0.037;
    const z = y + 0.41 + (((i * 13) % 9) - 4) * 0.029;
    extrude(
      o,
      'stone',
      rect(p, q, 0.286, 0.286),
      y + 0.07,
      first + 0.16,
      tint(rough, ((i % 3) - 1) * 0.027),
    );
    extrude(o, 'trim', rect(p + 0.035 * a, q + 0.018 * b, 0.226, 0.218), first + 0.1, z, pale);
    if (tier > 1)
      tri(
        o,
        'trim',
        P(p - 0.2, z, q + 0.08),
        P(p + 0.19, z, q + 0.18),
        P(p + 0.05, z + 0.08, q - 0.19),
        ochre,
      );
  }
}
function geometry(sink, tier) {
  const out = withFootprintCaps(tape(sink, grade.hall));
  for (const [j, r] of shape.rows.entries()) arcade(out, tier, r, j);
  for (const [j, r] of shape.perimeter.entries()) damageStrip(out, tier, r, j + 31);
  minaret(withFootprintCaps(tape(sink, { x: 0, z: 0, base: grade.towerY })), tier, shape.tower);
}
export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
