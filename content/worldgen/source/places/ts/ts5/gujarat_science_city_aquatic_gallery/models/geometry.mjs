/** A segmented nautilus concrete gallery, exposed curved glass and gill openings. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.26 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Deep-blue gallery glass',
    roughness: 0.39,
    metallic: 0.25,
  },
};
const white = ['dddcd0', 'd4d7cb', 'cdd3cc', 'e4e1d5', 'dbdcd3'].map(rgb);
const edge = rgb('b6bcb3'),
  dark = rgb('43616b'),
  blue = rgb('648791'),
  steel = rgb('bbc4be'),
  stone = rgb('aaa998');
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function at(t, u, w = 1) {
  const angle = 0.34 - 2 * Math.PI * (1 - t);
  const radius = 16.5 + 43.5 * t;
  const width = 12.8 + 25.4 * t;
  const radial = radius - width * u + (1 - w) * 2.4;
  const wallTop = 7.72 + 11.01 * t;
  const y = 0.63 + w * (wallTop + 1.94 * Math.sin(Math.PI * u) - 0.58 * u);
  return [radial * Math.cos(angle) - 8.25, y, radial * Math.sin(angle) * 0.93 + 6.8];
}
function spiral(out, detail) {
  const n = [24, 40, 64, 85][detail],
    m = [2, 3, 4, 6][detail];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const cover = a < 0.62 || a > 0.79;
    for (let k = 0; k < m; k++) {
      const s = k / m,
        t = (k + 1) / m;
      quad(out, 'roof', at(a, s), at(a, t), at(b, t), at(b, s), white[(k + Math.floor(5 * a)) % 5]);
    }
    const aa = at(a, 0, 0),
      bb = at(b, 0, 0),
      cc = at(b, 0, 1),
      dd = at(a, 0, 1);
    const inside = at(a, 1, 0),
      end = at(b, 1, 0),
      high = at(b, 1, 1),
      start = at(a, 1, 1);
    quad(
      out,
      cover ? 'wall' : 'glass',
      aa,
      dd,
      cc,
      bb,
      cover ? white[Math.floor(6 * a) % 5] : i % 3 ? blue : dark,
    );
    quad(out, 'wall', inside, end, high, start, white[(i + 3) % 5]);
    if (detail) {
      const no = normalFor(aa, dd, cc);
      const nudge = (p) => p.map((v, k) => v + 0.11 * no[k]);
      if (!cover) beam(out, 'trim', nudge(aa), nudge(dd), 0.2, 0.21, steel);
      if (a > 0.28 && cover && i % (detail >= 2 ? 2 : 3) === 0) {
        const p = nudge(mix(aa, dd, 0.26)),
          q = nudge(mix(bb, cc, 0.35));
        const r = nudge(mix(bb, cc, 0.77)),
          s = nudge(mix(aa, dd, 0.67));
        const left = mix(p, q, 0.17),
          right = mix(p, q, 0.62),
          start = mix(s, r, 0.4),
          finish = mix(s, r, 0.88);
        quad(out, 'glass', left, start, finish, right, dark);
        if (detail >= 2) beam(out, 'trim', finish, right, 0.12, 0.12, edge);
      }
    }
    if (i % Math.max(1, Math.floor(n / 9)) === 0) {
      const p = at(a, 0.02),
        q = at(a, 0.91);
      beam(
        out,
        'trim',
        p.map((v, k) => (k === 1 ? v + 0.04 : v)),
        q.map((v, k) => (k === 1 ? v + 0.04 : v)),
        0.21,
        0.18,
        edge,
      );
    }
  }
  for (const [t, reverse] of [
    [0, true],
    [1, false],
  ]) {
    const a = at(t, 0, 0),
      b = at(t, 1, 0),
      c = at(t, 1, 1),
      d = at(t, 0, 1);
    if (reverse) quad(out, 'glass', a, b, c, d, blue);
    else quad(out, 'glass', a, d, c, b, blue);
    const n = [3, 6, 9, 12][detail];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      beam(out, 'trim', at(t, u, 0), at(t, u, 1), 0.22, 0.24, steel);
    }
  }
}
function interiorHood(out, detail) {
  const n = [14, 22, 34, 48][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const p = (t, r, y) => [-8.25 + r * Math.cos(t), y, 6.8 + r * 0.91 * Math.sin(t)];
    quad(
      out,
      'glass',
      p(a, 12.5, 0.68),
      p(a, 12.5, 10.2),
      p(b, 12.5, 10.2),
      p(b, 12.5, 0.68),
      i % 3 ? dark : blue,
    );
    quad(
      out,
      'roof',
      p(a, 15.67, 10.33),
      p(a, 10.4, 18.88),
      p(b, 10.4, 18.88),
      p(b, 15.67, 10.33),
      white[i % 5],
    );
    tri(out, 'roof', [-8.25, 21, 6.8], p(b, 10.4, 18.88), p(a, 10.4, 18.88), white[1]);
  }
}
function publicEntry(out, detail) {
  box(out, 'wall', [3.42, -0.44, 1.4], [51.5, 0.69, 41.98], stone);
  box(out, 'glass', [13.58, 0.73, 18.14], [46.13, 7.8, 32.84], dark);
  box(out, 'trim', [10.1, 7.89, 20.2], [48.3, 8.69, 38.73], steel);
  for (let i = 0; i < [4, 7, 12, 16][detail]; i++) {
    const n = [4, 7, 12, 16][detail];
    const x = 14.2 + 31.3 * (i / (n - 1));
    beam(out, 'trim', [x, 0.74, 33.01], [x, 8.04, 33.01], 0.16, 0.19, steel);
  }
  box(out, 'wall', [14.45, 0.16, 41.7], [45.3, 0.43, 45.3], edge);
  box(out, 'wall', [14.45, 0.12, 44.78], [45.3, 0.28, 47.55], stone);
}
function gallery(out, detail) {
  publicEntry(out, detail);
  interiorHood(out, detail);
  spiral(out, detail);
}
export const buildSkyline = outward((out) => gallery(out, 0));
export const buildDistrict = outward((out) => gallery(out, 1));
export const buildStreet = outward((out) => gallery(out, 2));
export const buildCloseup = outward((out) => gallery(out, 3));
