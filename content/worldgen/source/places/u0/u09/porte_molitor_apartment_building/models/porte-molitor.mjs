import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  slab: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.61 },
  blocks: { slot: 'wall', graph: 'plaster_lime', roughness: 0.73 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  shutter: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const c = {
  chalk: rgb('e7e5d7'),
  cream: rgb('d9d7ca'),
  mortar: rgb('a4a9a3'),
  block: rgb('c0d0cb'),
  blockLight: rgb('ccd5cb'),
  blockDark: rgb('a6bcb9'),
  glass: rgb('6d8990'),
  glassDark: rgb('536768'),
  glassLight: rgb('849a9a'),
  steel: rgb('636867'),
  shade: rgb('989991'),
  dark: rgb('494e4b'),
  wood: rgb('a58461'),
  rust: rgb('8f6555'),
  cool: rgb('bdbeb3'),
  zinc: rgb('8f9696'),
};
const levels = [3.15, 6.22, 9.36, 12.32, 15.28, 18.21, 21.22];
const baseline = -0.93;
const ring = site.outline;
const streetWest = wallFace(ring[1], ring[3]);
const streetEast = wallFace(ring[8], ring[10]);
const landing = levels.at(-1);
const sample = (f, t, y, d = 0) => f.P(t * f.length, y, d);
const uv = [
  [0.17, 0.21],
  [0.83, 0.21],
  [0.83, 0.82],
  [0.17, 0.82],
];
const quadPoints = (f, a, b, lo, hi, d) => [
  sample(f, a, lo, d),
  sample(f, b, lo, d),
  sample(f, b, hi, d),
  sample(f, a, hi, d),
];
function face(out, key, f, a, b, lo, hi, d, color) {
  const p = quadPoints(f, a, b, lo, hi, d);
  if (key === 'glass') out.addQuad(key, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], uv, color);
  else quad4(out, key, ...p, color);
}
const thick = (out, key, f, a, b, lo, hi, d0, d1, color) =>
  fbox(out, key, f, a * f.length, b * f.length, lo, hi, d0, d1, color, { bottom: true });
function flat(out, r, y, color) {
  const ids = earcut(r.flat()),
    p = ([x, z]) => [x, y, z];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => r[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
    if (cross < 0) tri(out, 'slab', p(a), p(b), p(d), color);
    else tri(out, 'slab', p(a), p(d), p(b), color);
  }
}
function windows(out, f, a, b, lo, hi, depth, count, detail, seed) {
  const o = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const l = a + i * o,
      r = l + o;
    const shade =
      (seed + i) % 5 === 3 ? c.glassLight : (seed + i) % 7 === 2 ? c.glassDark : c.glass;
    face(out, 'glass', f, l + 0.0028, r - 0.0028, lo + 0.025, hi - 0.021, depth, shade);
    if (detail >= 1) face(out, 'metal', f, l - 0.0016, l + 0.0019, lo, hi, depth + 0.021, c.steel);
    if (detail >= 2 && i % 3 !== 0)
      face(
        out,
        'metal',
        f,
        l + 0.005,
        r - 0.004,
        lo + (hi - lo) * 0.36,
        lo + (hi - lo) * 0.36 + 0.029,
        depth + 0.019,
        c.steel,
      );
  }
  for (const h of [lo, hi - 0.039])
    face(out, 'metal', f, a, b, h, h + 0.042, depth + 0.02, c.steel);
}
function glassBlocks(out, f, a, b, lo, hi, depth, detail, seed) {
  face(out, 'blocks', f, a, b, lo, hi, depth, c.mortar);
  const columns = detail === 0 ? 1 : detail === 1 ? 7 : detail === 2 ? 15 : 24,
    rows = detail <= 1 ? 1 : detail === 2 ? 3 : 4;
  const w = (b - a) / columns,
    h = (hi - lo) / rows;
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const x = a + i * w,
        y = lo + j * h;
      const light = (i * 7 + j * 3 + seed) % 29;
      face(
        out,
        'blocks',
        f,
        x + w * 0.071,
        x + w * 0.94,
        y + h * 0.081,
        y + h * 0.912,
        depth + 0.015,
        light > 22 ? c.blockLight : light < 3 ? c.blockDark : c.block,
      );
    }
}
function railing(out, f, a, b, lo, dep, detail) {
  const high = lo + 0.92;
  const count = detail === 0 ? 3 : detail === 1 ? 8 : detail === 2 ? 18 : 32;
  for (let i = 0; i <= count; i++) {
    const t = a + ((b - a) * i) / count;
    face(out, 'metal', f, t - 0.0016, t + 0.0016, lo, high, dep, c.steel);
  }
  for (const y of detail === 0
    ? [high]
    : detail < 2
      ? [lo + 0.07, high]
      : [lo + 0.06, lo + 0.26, lo + 0.52, lo + 0.74, high])
    thick(out, 'metal', f, a, b, y, y + 0.043, dep - 0.032, dep + 0.015, c.steel);
}
function base(out, f, east, detail) {
  // The Nungesser entrance is central. The Tourelle side has a separate sloping garage doorway and high sill.
  if (east) {
    thick(out, 'stucco', f, 0.028, 0.978, baseline, 3.12, -0.96, -0.8, c.cool);
    for (const [a, b] of [
      [0.053, 0.325],
      [0.61, 0.945],
    ]) {
      thick(out, 'stucco', f, a, b, -0.62, 0.35, -0.83, -0.57, c.chalk);
      windows(out, f, a, b, 0.42, 2.41, -0.66, detail >= 1 ? 3 : 2, detail, 1);
      face(out, 'shutter', f, a + 0.011, b - 0.008, 1.19, 2.44, -0.63, c.wood);
    }
    windows(out, f, 0.36, 0.573, 0.02, 2.74, -0.77, 3, detail, 4);
    face(out, 'metal', f, 0.347, 0.355, 0.01, 2.91, -0.71, c.steel);
    face(out, 'metal', f, 0.573, 0.58, 0.01, 2.91, -0.71, c.steel);
    for (const t of [0.036, 0.335, 0.591, 0.965])
      thick(out, 'stucco', f, t - 0.014, t + 0.014, baseline, 3.14, -0.84, -0.28, c.chalk);
  } else {
    thick(out, 'stucco', f, 0.035, 0.976, baseline, 3.12, -0.68, -0.54, c.cool);
    thick(out, 'metal', f, 0.084, 0.388, baseline, 2.87, -0.55, -0.53, c.dark);
    thick(out, 'stucco', f, 0.407, 0.968, baseline, 0.85, -0.54, -0.27, c.chalk);
    windows(out, f, 0.418, 0.947, 0.87, 2.77, -0.245, detail >= 1 ? 5 : 3, detail, 2);
    face(out, 'metal', f, 0.094, 0.362, 1.31, 1.38, -0.513, c.steel);
    for (const t of [0.072, 0.403, 0.959])
      thick(out, 'stucco', f, t - 0.015, t + 0.015, baseline, 3.14, -0.55, -0.1, c.chalk);
  }
  thick(out, 'slab', f, 0.012, 0.988, 3.04, 3.29, -0.73, 0.09, c.cream);
}
function projectingWindows(out, f, east, detail) {
  const a = east ? 0.087 : 0.105,
    b = east ? 0.905 : 0.888;
  const inset = [a, a + 0.085, b - 0.075, b],
    depth = east ? [0.39, 0.87, 0.83, 0.4] : [0.37, 0.81, 0.88, 0.41];
  const project = (i, y) => sample(f, inset[i], y, depth[i]);
  for (let i = 0; i < inset.length - 1; i++) {
    const [x, , z] = project(i, 0),
      [X, , Z] = project(i + 1, 0);
    const plane = wallFace([x, z], [X, Z]),
      mid = i === 1;
    for (const [k, row] of [3, 4].entries()) {
      const lo = levels[row - 1],
        hi = levels[row],
        start = lo + 0.08,
        end = lo + 0.82;
      glassBlocks(
        out,
        plane,
        0.0,
        1.0,
        start,
        end,
        0,
        mid ? detail : Math.min(detail, 1),
        k + i * 2,
      );
      windows(
        out,
        plane,
        0.002,
        0.997,
        end + 0.02,
        hi - 0.21,
        -0.014,
        mid ? (detail === 0 ? 3 : detail === 1 ? 4 : 6) : 1,
        detail,
        k + i,
      );
      thick(out, 'metal', plane, 0, 1, hi - 0.235, hi - 0.12, -0.069, 0.025, c.steel);
    }
    glassBlocks(
      out,
      plane,
      0,
      1,
      levels[4] - 0.13,
      levels[4] + 0.48,
      0.009,
      mid ? detail : Math.min(detail, 1),
      i + 2,
    );
    thick(out, 'slab', plane, 0, 1, levels[2] - 0.215, levels[2] + 0.065, -0.39, 0.08, c.chalk);
    thick(out, 'slab', plane, 0, 1, levels[4] + 0.47, levels[4] + 0.58, -0.2, 0.04, c.cream);
  }
  for (const i of [0, 3]) {
    const a = project(i, levels[2] - 0.21),
      b = project(i, levels[4] + 0.57),
      p = (y) => sample(f, inset[i], y, -0.11);
    const pts = [p(a[1]), a, b, p(b[1])];
    quad4(out, 'stucco', ...(i === 0 ? pts.toReversed() : pts), c.chalk);
  }
}
function street(out, f, east, detail) {
  base(out, f, east, detail);
  face(out, 'stucco', f, 0.011, 0.989, 3.26, landing - 0.19, -0.69, c.dark);
  for (const [a, b] of [
    [0.0, 0.044],
    [0.954, 1.0],
  ])
    thick(out, 'stucco', f, a, b, baseline, landing, -0.59, 0.09, c.chalk);
  for (const [a, b] of [
    [0.043, 0.078],
    [0.919, 0.954],
  ]) {
    face(out, 'metal', f, a, b, 3.29, landing, 0.02, c.steel);
    for (let row = 1; row <= 6; row++) {
      const lo = levels[row - 1],
        hi = levels[row];
      glassBlocks(
        out,
        f,
        a + 0.004,
        b - 0.004,
        lo + 0.21,
        lo + 0.79,
        0.032,
        Math.min(detail, 1),
        row,
      );
      face(out, 'glass', f, a + 0.004, b - 0.004, lo + 0.81, hi - 0.21, 0.04, c.glassLight);
    }
  }
  for (const row of [1, 2, 5, 6]) {
    const lo = levels[row - 1],
      hi = levels[row],
      balcony = row !== 1;
    const y0 = lo + (balcony ? 0.27 : 0.21),
      y1 = hi - 0.25;
    const dep = balcony ? (row === 2 ? 0.69 : 0.58) : 0.108;
    thick(out, 'slab', f, 0.053, 0.949, lo - 0.08, lo + 0.13, -0.64, dep, c.cream);
    windows(
      out,
      f,
      0.081,
      0.92,
      y0,
      y1,
      balcony ? -0.43 : -0.06,
      detail === 0 ? 3 : detail === 1 ? 5 : 8,
      detail,
      row + (east ? 1 : 3),
    );
    if (row === 1) face(out, 'metal', f, 0.081, 0.92, lo + 1.24, lo + 1.297, -0.038, c.steel);
    else railing(out, f, 0.082, 0.917, lo + 0.148, dep - 0.067, detail);
    face(out, 'metal', f, 0.071, 0.922, hi - 0.244, hi - 0.149, balcony ? -0.402 : -0.037, c.steel);
    if ((east && row === 2) || (!east && row === 6)) {
      const [l, r] = east ? [0.095, 0.904] : [0.235, 0.919];
      const y = hi - 0.45;
      const point = (t, h, d) => sample(f, t, h, d);
      quad4(
        out,
        'shutter',
        point(l, y, 0.46),
        point(r, y, 0.46),
        point(r, y + 0.53, -0.37),
        point(l, y + 0.53, -0.37),
        east ? c.cream : c.rust,
      );
      face(out, 'shutter', f, l, r, y - 0.105, y, 0.46, east ? c.cream : c.rust);
    }
  }
  projectingWindows(out, f, east, detail);
  thick(out, 'slab', f, 0, 1, landing - 0.26, landing + 0.15, -0.73, 0.16, c.chalk);
  railing(out, f, 0.053, 0.946, landing + 0.18, 0.105, detail);
  // The receded seventh-floor studio and living room both face the street.
  const rf = wallFace(
    ...[0.072, 0.924].map((t) => {
      const [x, , z] = sample(f, t, 0, -1.69);
      return [x, z];
    }),
  );
  windows(
    out,
    rf,
    0.018,
    0.977,
    landing + 0.23,
    24.27,
    0,
    detail < 2 ? 4 : 7,
    detail,
    east ? 1 : 5,
  );
  thick(out, 'stucco', rf, 0, 1, 24.27, 24.63, -0.32, 0.075, c.chalk);
}
function roofStudio(out, detail) {
  // A central stepped terrace and two separate, low segmental studio covers.
  const end = (f, t, d) => {
    const [x, , z] = sample(f, t, 0, d);
    return [x, z];
  };
  const e = [end(streetEast, 0.116, -1.83), end(streetEast, 0.865, -1.83)];
  const w = [end(streetWest, 0.868, -1.83), end(streetWest, 0.118, -1.83)];
  const points = (x, z, y) => {
    const a = e[0].map((p, i) => p + (w[0][i] - p) * x);
    const b = e[1].map((p, i) => p + (w[1][i] - p) * x);
    return [a[0] + (b[0] - a[0]) * z, y, a[1] + (b[1] - a[1]) * z];
  };
  for (const [first, last, l, r, lo, rise] of [
    [0.0, 0.44, 0.018, 0.982, 24.59, 1.31],
    [0.57, 1, 0.035, 0.958, 24.51, 1.15],
  ]) {
    const n = detail === 0 ? 3 : detail === 1 ? 5 : detail === 2 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n,
        x = first + (last - first) * u,
        X = first + (last - first) * v;
      const y = lo + rise * Math.sin(Math.PI * u),
        Y = lo + rise * Math.sin(Math.PI * v);
      quad4(
        out,
        'slab',
        points(x, r, y),
        points(X, r, Y),
        points(X, l, Y),
        points(x, l, y),
        c.zinc,
      );
      for (const z of [l, r]) {
        const p = [points(x, z, landing), points(X, z, landing), points(X, z, Y), points(x, z, y)];
        quad4(out, 'stucco', ...(z === l ? p.toReversed() : p), c.cream);
      }
    }
    for (const [x, y] of [
      [first, lo],
      [last, lo],
    ])
      if (x > 0 && x < 1) {
        const p = [points(x, l, landing), points(x, r, landing), points(x, r, y), points(x, l, y)];
        quad4(out, 'stucco', ...(x === first ? p.toReversed() : p), c.cream);
      }
  }
  const deck = [0.34, 0.66].flatMap((x, i) =>
    (i === 0 ? [0.15, 0.845] : [0.845, 0.15]).map((z) => {
      const [a, , b] = points(x, z, 22.04);
      return [a, b];
    }),
  );
  flat(out, deck, 22.04, c.cool);
  for (const [x, z, hi, color] of [
    [0.48, 0.69, 24.94, c.chalk],
    [0.71, 0.86, 25.71, c.cream],
    [0.22, 0.105, 25.52, c.cream],
  ]) {
    const [a, , b] = points(x, z, 0),
      f = wallFace([a - 0.45, b + 0.36], [a + 0.45, b + 0.36]);
    fbox(out, 'stucco', f, 0, 0.9, 22, hi, -0.67, 0, color);
    fbox(out, 'slab', f, -0.071, 0.976, hi - 0.016, hi + 0.12, -0.73, 0.048, c.zinc);
  }
  if (detail >= 2) {
    const [a, , b] = points(0.47, 0.19, 0),
      f = wallFace([a - 1.0, b], [a + 1.0, b]);
    fbox(out, 'stone', f, 0, f.length, 22.045, 22.43, -0.49, 0.04, c.cream);
    railing(out, f, 0.074, 0.916, 22.45, 0.011, detail - 1);
  }
}
function build(out, detail) {
  for (let i = 0; i < ring.length; i++) {
    if ([1, 2, 8, 9].includes(i)) continue;
    const f = wallFace(ring[i], ring[(i + 1) % ring.length]);
    face(
      out,
      'stucco',
      f,
      0,
      1,
      baseline,
      landing,
      i === 5 || i === 12 ? -0.001 : 0,
      i === 5 || i === 12 ? c.shade : c.cream,
    );
    if (detail >= 1 && [5, 12].includes(i)) {
      for (let row = 1; row <= 6; row++) {
        const lo = levels[row - 1],
          hi = levels[row];
        windows(out, f, 0.23, 0.82, lo + 0.7, hi - 0.43, 0.021, 3, detail, row);
        thick(out, 'slab', f, 0.21, 0.85, lo + 0.56, lo + 0.68, -0.015, 0.1, c.chalk);
      }
    }
  }
  flat(out, ring, landing, c.cool);
  street(out, streetEast, true, detail);
  street(out, streetWest, false, detail);
  roofStudio(out, detail);
}
function distantStreet(out, f) {
  face(out, 'stucco', f, 0.0, 1, baseline, levels[0], -0.47, c.chalk);
  face(out, 'glass', f, 0.11, 0.89, 0.22, 2.59, -0.45, c.glassDark);
  for (const side of [
    [0, 0.06],
    [0.945, 1],
  ])
    face(out, 'stucco', f, ...side, levels[0], landing, 0.052, c.chalk);
  for (let row = 1; row <= 6; row++) {
    const lo = levels[row - 1],
      hi = levels[row],
      bow = row === 3 || row === 4,
      depth = bow ? 0.78 : 0;
    face(out, 'blocks', f, 0.06, 0.945, lo, lo + 0.63, depth, c.block);
    face(out, 'glass', f, 0.06, 0.945, lo + 0.67, hi - 0.16, depth, c.glass);
    face(out, 'metal', f, 0.06, 0.945, hi - 0.16, hi, depth + 0.014, c.steel);
    for (const t of [0.235, 0.425, 0.615, 0.805])
      face(out, 'metal', f, t - 0.003, t + 0.003, lo + 0.65, hi - 0.14, depth + 0.019, c.steel);
  }
  thick(out, 'slab', f, 0, 1, landing - 0.24, landing + 0.12, -0.72, 0.14, c.chalk);
  face(out, 'glass', f, 0.07, 0.924, landing + 0.13, 24.28, -1.69, c.glass);
  face(out, 'stucco', f, 0.07, 0.924, 24.28, 24.63, -1.65, c.chalk);
}
export const buildSkyline = outward(function buildSkyline(out) {
  for (let i = 0; i < ring.length; i++) {
    if ([1, 2, 8, 9].includes(i)) continue;
    face(
      out,
      'stucco',
      wallFace(ring[i], ring[(i + 1) % ring.length]),
      0,
      1,
      baseline,
      landing,
      0,
      c.cream,
    );
  }
  flat(out, ring, landing, c.cool);
  distantStreet(out, streetEast);
  distantStreet(out, streetWest);
  roofStudio(out, 0);
});
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
