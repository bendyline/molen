import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../shrine-plan.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  panel: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.46 },
};

const { axis, front, sections } = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const F = { P };
const box = (o, slot, u, U, y, Y, v, V, c) => fbox(o, slot, F, u, U, y, Y, v, V, c);
const stones = ['5b5757', '6b605e', '584f4e', '625b59', '776866', '534e50'].map(rgb);
const masonryTint = ['5c5355', '61595a', '554e4f', '655b5c', '695f5f', '535052'].map(rgb);
const zinc = rgb('818e98'),
  slate = rgb('5d6068'),
  oxide = rgb('8a5f54');
const pale = rgb('b4a8a1'),
  timber = rgb('67504b'),
  finish = rgb('bfc0b6');
const shadows = rgb('53575d'),
  windows = rgb('657783');
const lower = -4.25;
const height = (s, [u, v]) =>
  s.eave - s.slope * v + s.rise * Math.max(0, 1 - Math.abs(u - s.mid) / s.width);
const belt = ([u, v]) => Math.min(2.75, Math.max(-2.35, 1.16 - u * 0.069 - v * 0.194));

function cap(out, slot, ring, grade, tint) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = Array.from(idx.slice(i, i + 3), (k) => {
      const q = ring[k];
      return P(q[0], grade(q), q[1]);
    });
    const det = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(det) > 1e-6) tri(out, slot, a, ...(det > 0 ? [b, c] : [c, b]), tint);
  }
}

function walls(out, s, detail) {
  const signed = s.area.reduce((acc, p, i) => {
    const q = s.area[(i + 1) % s.area.length];
    return acc + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const boundary = signed < 0 ? s.area : s.area.toReversed();
  // A wall crossing the ridge needs its own peak vertex to close the gable.
  const ring = boundary.flatMap((p, i) => {
    const q = boundary[(i + 1) % boundary.length];
    const a = p[0] - s.mid,
      b = q[0] - s.mid;
    if (a * b >= 0) return [p];
    const t = a / (a - b);
    return [p, [s.mid, p[1] + t * (q[1] - p[1])]];
  });
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      du = b[0] - a[0],
      dv = b[1] - a[1],
      len = Math.hypot(du, dv);
    if (len < 0.02) continue;
    const edge = (p, y) => P(p[0], y, p[1]);
    const A = edge(a, belt(a)),
      B = edge(b, belt(b));
    quad4(out, 'basalt', edge(a, lower), edge(b, lower), B, A, stones[i % 6]);
    quad4(
      out,
      s.tint === 'slate' ? 'timber' : 'panel',
      A,
      B,
      edge(b, height(s, b) - 0.018),
      edge(a, height(s, a) - 0.018),
      s.tint === 'slate' ? timber : pale,
    );
    if (detail >= 1)
      beam(
        out,
        'timber',
        edge(a, height(s, a) - 0.112),
        edge(b, height(s, b) - 0.112),
        0.12,
        0.098,
        timber,
      );
    if (detail < 2 || len < 0.7) continue;
    const [nx, nz] = [-dv / len, du / len];
    const count = Math.ceil(len / (detail === 3 ? 0.56 : 0.9));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.34 + (0.28 * ((i * 19 + j * 31) % 29)) / 29) / count;
      const u = a[0] + du * t + nx * 0.018,
        v = a[1] + dv * t + nz * 0.018;
      const y = belt([u, v]) - 0.1 - 0.038 * (j % 3);
      const radius = Math.min(0.27, (len / count) * (0.38 + 0.065 * (j % 3)));
      sphere(
        out,
        'basalt',
        P(u, y, v),
        [radius, 0.105 + (j % 3) * 0.019, radius],
        stones[(j + i) % 6],
        detail === 3 ? 6 : 5,
        3,
      );
      if (detail === 3 && j % 2)
        sphere(
          out,
          'basalt',
          P(u - (du * 0.19) / count, y - 0.19, v - (dv * 0.19) / count),
          [radius * 0.81, 0.092, radius * 0.77],
          masonryTint[(j + 2 * i) % 6],
          6,
          3,
        );
    }
  }
}

function cover(out, s, detail) {
  for (const p of s.roofs)
    cap(
      out,
      s.tint === 'gray' ? 'tile' : 'roof',
      p,
      (q) => height(s, q),
      s.tint === 'rust' ? oxide : s.tint === 'gray' ? slate : zinc,
    );
  if (detail < 1) return;
  for (const poly of s.roofs)
    for (const [j, a] of poly.entries()) {
      const b = poly[(j + 1) % poly.length];
      if (Math.abs(a[0] - s.mid) > 0.0001 || Math.abs(b[0] - s.mid) > 0.0001 || b[1] - a[1] < 0.15)
        continue;
      beam(
        out,
        s.tint === 'gray' ? 'tile' : 'roof',
        P(a[0], height(s, a) + 0.022, a[1]),
        P(b[0], height(s, b) + 0.022, b[1]),
        0.13,
        0.14,
        s.tint === 'rust' ? timber : zinc,
      );
      if (detail >= 2 && s.tint === 'rust') {
        for (const v of [a[1] + 0.18, b[1] - 0.18])
          for (const side of [-1, 1])
            beam(
              out,
              'timber',
              P(s.mid - side * 0.15, height(s, [s.mid, v]) - 0.02, v),
              P(s.mid + side * 0.23, height(s, [s.mid, v]) + 0.33, v),
              0.057,
              0.065,
              oxide,
            );
      }
    }
}

function courtFacade(out, detail) {
  const v = 3.638,
    y = 0.66,
    h = 2.62;
  box(out, 'timber', -5.52, 4.15, y, h, v - 0.05, v + 0.027, timber);
  const widths = [
    [-5.28, -3.32],
    [-3.03, -1.07],
    [-0.78, 1.6],
    [1.89, 3.9],
  ];
  for (const [i, [u, end]] of widths.entries()) {
    box(out, 'panel', u, end, y + 0.05, h - 0.1, v + 0.028, v + 0.051, i === 2 ? shadows : pale);
    box(out, 'glass', u + 0.07, end - 0.07, y + 0.51, h - 0.24, v + 0.052, v + 0.062, windows);
    if (detail < 1) continue;
    for (const x of [u, (u + end) / 2, end])
      box(out, 'timber', x - 0.025, x + 0.025, y, h, v + 0.062, v + 0.093, finish);
    for (const q of [y + 0.57, y + 1.2, h - 0.16])
      box(out, 'timber', u, end, q - 0.021, q + 0.021, v + 0.059, v + 0.095, finish);
  }
  const s = sections.find((s) => s.id === 'west-gabled-hall');
  const lo = Math.min(...s.area.map((q) => q[0])),
    hi = Math.max(...s.area.map((q) => q[0]));
  const frontV = Math.max(...s.area.map((q) => q[1])) - 0.004;
  const floor = -0.1,
    top = 1.94;
  box(
    out,
    'timber',
    lo + 0.61,
    hi - 0.59,
    floor - 0.09,
    top + 0.12,
    frontV - 0.048,
    frontV + 0.037,
    timber,
  );
  box(
    out,
    'panel',
    s.mid - 1.62,
    s.mid + 1.62,
    floor + 0.09,
    top - 0.09,
    frontV + 0.037,
    frontV + 0.065,
    darkRed,
  );
  if (detail >= 1)
    for (let i = -5; i <= 5; i++) {
      const u = s.mid + i * 0.276;
      box(
        out,
        'timber',
        u - 0.035,
        u + 0.035,
        floor + 0.13,
        top - 0.12,
        frontV + 0.065,
        frontV + 0.083,
        timber,
      );
    }
  if (detail >= 2) {
    box(
      out,
      'stone',
      s.mid - 0.66,
      s.mid + 0.66,
      top + 0.25,
      top + 0.51,
      frontV + 0.031,
      frontV + 0.078,
      finish,
    );
    for (const d of [-2, 2])
      box(
        out,
        'stone',
        s.mid + d - 0.115,
        s.mid + d + 0.115,
        floor - 0.14,
        floor + 0.45,
        frontV - 0.17,
        frontV + 0.1,
        pale,
      );
  }
}
const darkRed = rgb('795f58');

function build(out, detail) {
  for (const s of sections) {
    if (s.width < 0.02) continue;
    walls(out, s, detail);
    cover(out, s, detail);
  }
  courtFacade(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
