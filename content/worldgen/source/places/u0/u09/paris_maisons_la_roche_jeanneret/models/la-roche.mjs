import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  panes: { slot: 'window', graph: 'window_sliding', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  door: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.93 },
  footing: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.97 },
};
const c = {
  faience: rgb('eae1c8'),
  pale: rgb('f7edd7'),
  ochre: rgb('d6c9af'),
  shadow: rgb('b7aa8e'),
  concrete: rgb('b2aba0'),
  foot: rgb('a29a8a'),
  dark: rgb('505652'),
  glass: rgb('677c82'),
  cool: rgb('869094'),
  warm: rgb('8a827e'),
  frame: rgb('4f534e'),
  metal: rgb('a4aba6'),
  door: rgb('524b43'),
};
const { u, v } = site.axes;
const project = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const transformed = (out) => ({
  addQuad(slot, ref, points, normal, uv, tint) {
    out.addQuad(slot, ref, points.map(project), project(normal), uv, tint);
  },
  addTriangle(slot, ref, points, normal, uv, tint) {
    out.addTriangle(slot, ref, points.map(project), project(normal), uv, tint);
  },
});
const roche = site.plan.roche[0],
  jeanneret = site.plan.jeanneret[0],
  bottom = -0.73;
const galleryFront = [...roche.slice(4, 10)].reverse();
const westJoint = [-0.705, -12.908];
const mainRoche = [...roche.slice(0, 5), westJoint, ...roche.slice(11)];
const courtCeiling = 2.58,
  galleryRoof = 9.34,
  rocheRoof = 8.06,
  jeanneretRoof = 10.38;
const xi = ([x, z], y) => [x, y, z];
const uvMetric = [
  [0.17, 0.16],
  [0.83, 0.16],
  [0.83, 0.84],
  [0.17, 0.84],
];
function surface(out, slot, f, a, b, lo, hi, d, tint) {
  if (b - a < 0.009 || hi - lo < 0.009) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot === 'panes')
    out.addQuad(slot, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], uvMetric, tint);
  else quad4(out, slot, ...p, tint);
}
function roof(out, ring, height, tint, up = true) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const [l, r] = cross < 0 === up ? [b, d] : [d, b];
    tri(out, 'deck', xi(a, height), xi(l, height), xi(r, height), tint);
  }
}
function walls(out, ring, y0, y1, { skip = [], tint = c.faience } = {}) {
  for (const [i, a] of ring.entries()) {
    if (skip.includes(i)) continue;
    const f = wallFace(a, ring[(i + 1) % ring.length]);
    surface(out, 'render', f, 0, f.length, y0, y1, 0, tint);
  }
}
function windows(out, f, a, b, lo, hi, detail, bays, depth = 0.075) {
  const span = (b - a) / bays;
  for (let i = 0; i < bays; i++) {
    const l = a + i * span,
      r = l + span,
      tint = [c.glass, c.glass, c.cool, c.glass, c.warm][i % 5];
    surface(out, 'panes', f, l + 0.017, r - 0.017, lo + 0.023, hi - 0.026, -depth, tint);
    surface(out, 'metal', f, l - 0.015, l + 0.015, lo + 0.012, hi - 0.013, -depth + 0.016, c.frame);
  }
  surface(out, 'metal', f, b - 0.018, b + 0.017, lo + 0.013, hi - 0.013, -depth + 0.015, c.frame);
  for (const y of [lo, hi - 0.035])
    fbox(out, 'metal', f, a - 0.023, b + 0.023, y, y + 0.038, -depth - 0.027, 0.023, c.frame);
  if (detail >= 1) {
    for (const x of [a, b])
      fbox(out, 'metal', f, x - 0.018, x + 0.018, lo, hi, -depth, 0.028, c.frame);
  }
}
function curvedGalleryPlan(detail) {
  const steps = [1, 2, 3, 5][detail];
  const tangent = (i) => {
    const [a, b] = [
      galleryFront[Math.max(0, i - 1)],
      galleryFront[Math.min(galleryFront.length - 1, i + 1)],
    ];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const curve = galleryFront.slice(0, -1).flatMap(([ax, az], i) => {
    const [bx, bz] = galleryFront[i + 1],
      dx = bx - ax,
      m = tangent(i) * dx,
      n = tangent(i + 1) * dx;
    return Array.from({ length: steps }, (_, k) => {
      const t = k / steps,
        s = t * t,
        q = s * t;
      return [
        ax + dx * t,
        (2 * q - 3 * s + 1) * az + (q - 2 * s + t) * m + (-2 * q + 3 * s) * bz + (q - s) * n,
      ];
    });
  });
  return [...curve, galleryFront.at(-1)];
}
function gallery(out, detail) {
  const curve = curvedGalleryPlan(detail);
  const ring = outwardRing([roche[10], westJoint, ...curve.toReversed()]);
  roof(out, ring, courtCeiling, c.concrete, false);
  roof(out, ring, galleryRoof, c.concrete);
  const lo = 7.44,
    hi = 8.82;
  for (let i = 1; i < curve.length; i++) {
    const f = wallFace(curve[i - 1], curve[i]);
    surface(out, 'render', f, 0, f.length, courtCeiling, lo, 0, c.faience);
    surface(out, 'render', f, 0, f.length, hi, galleryRoof, 0, c.faience);
    const a = i === 1 ? 0.24 : 0.019,
      b = i === curve.length - 1 ? f.length - 0.2 : f.length - 0.018;
    surface(out, 'render', f, 0, a, lo, hi, 0, c.faience);
    surface(out, 'render', f, b, f.length, lo, hi, 0, c.faience);
    windows(
      out,
      f,
      a,
      b,
      lo,
      hi,
      detail,
      detail < 1 ? 1 : Math.max(1, Math.round(f.length / 0.81)),
      0.057,
    );
  }
  for (const [a, b] of [
    [roche[10], westJoint],
    [westJoint, roche[4]],
    [roche[9], roche[10]],
  ]) {
    const f = wallFace(b, a);
    surface(out, 'render', f, 0, f.length, courtCeiling, galleryRoof, 0, c.ochre);
  }
  const parapet = wallFace(roche[9], roche[8]);
  fbox(out, 'render', parapet, 0.12, parapet.length * 0.64, 3.37, 4.66, 0, 0.65, c.pale, {
    bottom: true,
  });
  if (detail >= 1) {
    fbox(out, 'metal', parapet, 0.12, parapet.length * 0.64, 4.66, 4.699, -0.027, 0.679, c.frame);
    surface(out, 'panes', parapet, 0.28, 1.07, 4.72, 5.52, 0.144, c.glass);
    for (const x of [0.245, 1.055])
      fbox(out, 'metal', parapet, x, x + 0.032, 4.7, 5.55, 0.112, 0.161, c.frame);
    for (const y of [4.702, 5.519])
      fbox(out, 'metal', parapet, 0.245, 1.084, y, y + 0.033, 0.112, 0.161, c.frame);
  }
  for (const [x, z, r] of [
    [-9.79, -10.62, 0.27],
    [-6.68, -9.77, 0.226],
    [-2.16, -9.46, 0.25],
  ])
    tower(
      out,
      'render',
      [x, z],
      r,
      detail === 0 ? 6 : detail === 3 ? 16 : 10,
      bottom,
      courtCeiling,
      c.faience,
      { top: false },
    );
  const butt = wallFace(roche[10], roche[9]);
  fbox(out, 'render', butt, 0, butt.length, bottom, courtCeiling, -0.24, 0.026, c.shadow);
}
function otherRoche(out, detail) {
  const ring = outwardRing(mainRoche);
  const frontSegment = [roche[1], roche[2]];
  const f = wallFace(...frontSegment.toReversed());
  const i = ring.indexOf(frontSegment[0]);
  const j = ring.indexOf(frontSegment[1]);
  walls(out, ring, bottom, rocheRoof, { skip: [(i + 1) % ring.length === j ? i : j] });
  roof(out, ring, rocheRoof, c.concrete);
  const arr = [
    { a: 0.41, b: 2.25, y: 0.12, h: 2.44, type: 'door' },
    { a: 0.51, b: 6.19, y: 3.07, h: 6.18, type: 'panes' },
  ];
  const cuts = [0, 0.41, 0.51, 2.25, 6.19, f.length];
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      mid = (a + b) / 2;
    let y = bottom;
    for (const row of arr.filter((o) => o.a < mid && mid < o.b)) {
      surface(out, 'render', f, a, b, y, row.y, 0, c.faience);
      y = row.h;
    }
    surface(out, 'render', f, a, b, y, rocheRoof, 0, c.faience);
  }
  for (const row of arr) {
    if (row.type === 'door') {
      fbox(out, 'door', f, row.a, row.b, row.y, row.h, -0.21, -0.041, c.door);
      if (detail > 1)
        fbox(out, 'metal', f, row.a + 0.41, row.a + 0.57, 1.14, 1.19, -0.047, -0.004, c.metal);
    } else {
      windows(out, f, row.a, row.b, row.y, row.h, detail, detail === 0 ? 3 : 6);
      if (detail >= 1) fbox(out, 'metal', f, row.a, row.b, 4.12, 4.169, -0.055, 0.015, c.frame);
    }
  }
  const back = wallFace(roche[12], roche[11]);
  for (const [a, b, lo, hi] of [
    [0.74, 1.48, 3.57, 4.62],
    [2.07, 6.12, 3.6, 4.77],
    [6.78, 10.88, 6.56, 7.32],
  ])
    windows(out, back, a, b, lo, hi, detail, b - a > 2 ? 3 : 1, 0.0);
  abox(out, 'deck', [2.81, rocheRoof - 0.045, -7.02], [5.85, 10.42, -3.17], c.ochre);
  for (const [x, z] of [
    [4.58, -10.83],
    [0.45, -2.55],
  ])
    abox(
      out,
      'render',
      [x - 0.21, rocheRoof, z - 0.22],
      [x + 0.21, rocheRoof + 0.7, z + 0.23],
      c.ochre,
    );
}
function residence(out, detail) {
  const base = outwardRing(jeanneret);
  const [a, b] = [jeanneret[6], jeanneret[5]];
  const f = wallFace(a, b);
  const i = base.indexOf(a),
    j = base.indexOf(b);
  walls(out, base, bottom, jeanneretRoof, { skip: [(i + 1) % base.length === j ? i : j] });
  const doors = [
    [0.26, 2.43, 0.09, 2.52],
    [2.72, 4.86, 0.09, 2.52],
  ];
  const band = [
    [0.23, 2.49, 4.62, 5.78],
    [2.63, 5.79, 4.62, 5.78],
    [5.92, 7.61, 4.62, 5.78],
  ];
  const squares = [
    [0.76, 1.88, 7.43, 8.54],
    [3.62, 4.76, 7.44, 8.53],
    [6.23, 7.36, 7.4, 8.52],
  ];
  const farm = [...doors, [5.34, 7.38, 0.87, 2.22], ...band, ...squares];
  const xs = [...new Set([0, f.length, ...farm.flatMap(([a, b]) => [a, b])])].toSorted(
    (a, b) => a - b,
  );
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i],
      mid = (a + b) * 0.5;
    let y = bottom;
    for (const [l, r, lo, hi] of farm
      .filter(([l, r]) => l < mid && mid < r)
      .toSorted((l, r) => l[2] - r[2])) {
      surface(out, 'render', f, a, b, y, lo, 0, c.faience);
      y = hi;
    }
    surface(out, 'render', f, a, b, y, jeanneretRoof, 0, c.faience);
  }
  for (const [a, b, lo, hi] of doors) fbox(out, 'metal', f, a, b, lo, hi, -0.097, -0.031, c.metal);
  for (const [a, b, lo, hi] of [[5.34, 7.38, 0.87, 2.22], ...band, ...squares])
    windows(out, f, a, b, lo, hi, detail, hi - lo > 1.3 ? 4 : b - a > 2 ? 5 : 1);
  const deck = jeanneretRoof - 0.92;
  roof(out, base, deck, c.concrete);
  const points = base;
  for (const [i, p] of points.entries()) {
    const f = wallFace(p, points[(i + 1) % points.length]);
    fbox(out, 'render', f, 0, f.length, deck - 0.064, jeanneretRoof, -0.185, 0.009, c.pale);
  }
  abox(out, 'render', [2.18, deck, 10.86], [5.37, 10.42, 14.94], c.ochre);
  abox(out, 'deck', [1.13, 10.42, 10.82], [5.39, 10.64, 14.99], c.concrete);
  if (detail > 0) {
    for (const [x, z] of [
      [0.85, 15.13],
      [-1.24, 5.19],
    ])
      abox(out, 'footing', [x - 0.31, deck, z - 0.58], [x + 0.31, deck + 0.37, z + 0.58], c.foot);
    for (const x of [1.49, 4.89])
      tower(out, 'render', [x, 11.21], 0.142, detail === 1 ? 7 : 12, deck, deck + 0.99, c.faience, {
        top: false,
      });
  }
}
function build(out, detail) {
  const target = transformed(out);
  gallery(target, detail);
  otherRoche(target, detail);
  residence(target, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
