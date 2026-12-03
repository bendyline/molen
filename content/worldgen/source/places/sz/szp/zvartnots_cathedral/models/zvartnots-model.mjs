import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tufa: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  slate: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.95 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
};

const stone = ['9f8974', 'a89582', '978376', '817775', 'ac8b76', '978b80'].map(rgb);
const cap = rgb('a8937f'),
  dark = rgb('887e71'),
  mold = rgb('b5a28d'),
  red = rgb('a78773');
const { center, floor } = site;
const polar = ([x, z], r, a) => [x + r * Math.cos(a), z + r * Math.sin(a)];
const circle = (c, r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => polar(c, r, turn - (i * Math.PI * 2) / n));
const faces = (r) => r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));

function platform(out, mesh, level) {
  const n = [12, 16, 20, 24][level];
  const base = Math.min(1.09, floor - 0.79);
  extrude(mesh, 'slate', circle(center, 21.03, n, 0.07), base - 0.62, base + 0.31, dark);
  extrude(mesh, 'tufa', circle(center, 20.23, n, 0.07), base + 0.3, base + 0.62, stone[2]);
  extrude(mesh, 'tufa', site.outline, base + 0.61, floor, stone[1], {
    topSlot: 'slate',
    topColor: cap,
  });
  const rim = circle(center, 19.01, n, 0.08);
  for (const [i, f] of faces(rim).entries()) {
    if (i === Math.round(n * 0.5) || i === Math.round(n * 0.5) - 1) continue;
    const w = f.length;
    const height = i > n * 0.12 && i < n * 0.4 ? 1.72 : 1.18 + 0.27 * Math.cos(i * 1.17);
    fbox(out, 'tufa', f, 0, w, floor - 0.12, floor + height, -1.19, 0.12, stone[i % stone.length]);
    if (level >= 1)
      fbox(
        out,
        'trim',
        f,
        0,
        w,
        floor + height - 0.16,
        floor + height,
        -1.23,
        0.23,
        stone[(i + 1) % stone.length],
      );
    if (level >= 2) {
      const count = Math.max(2, Math.ceil(w / 1.28));
      for (let j = 0; j < count; j++) {
        const u = (w * j) / count;
        fbox(
          out,
          'trim',
          f,
          u + 0.055,
          u + w / count - 0.041,
          floor + 0.37,
          floor + 0.66,
          -0.06,
          0.18,
          stone[(i + j + 2) % stone.length],
        );
      }
    }
  }
  const east = wallFace([25.63, -57.8], [27.04, -71.1]);
  fbox(out, 'rubble', east, 0, east.length, floor - 0.09, floor + 1.45, -1.44, 0.12, stone[0]);
  for (const t of [0.11, 0.82])
    fbox(
      out,
      'tufa',
      east,
      east.length * t,
      east.length * (t + 0.1),
      floor - 0.08,
      floor + 1.16,
      -7.25,
      0.1,
      dark,
    );
}

function arch(out, a, b, spring, level, i) {
  const f = wallFace(a, b),
    width = f.length;
  const half = width * 0.5,
    mid = half;
  const steps = [5, 8, 11, 14][level],
    depth = 0.61;
  const arc = roundArch(half, steps),
    rise = 0.77;
  const point = (j, r, y, d) => {
    const [u, v] = arc[j];
    return f.P(mid + u * r, spring + rise * v * r + y, d);
  };
  for (let j = 0; j < arc.length - 1; j++) {
    const outer = 1.16,
      band = stone[(j + i) % stone.length];
    quad4(
      out,
      'tufa',
      point(j, 1, 0, 0.08),
      point(j + 1, 1, 0, 0.08),
      point(j + 1, outer, 0.14, 0.08),
      point(j, outer, 0.14, 0.08),
      band,
    );
    quad4(
      out,
      'tufa',
      point(j + 1, 1, 0, -depth),
      point(j, 1, 0, -depth),
      point(j, outer, 0.14, -depth),
      point(j + 1, outer, 0.14, -depth),
      band,
    );
    quad4(
      out,
      'trim',
      point(j + 1, 1, 0, 0.08),
      point(j, 1, 0, 0.08),
      point(j, 1, 0, -depth),
      point(j + 1, 1, 0, -depth),
      dark,
    );
    quad4(
      out,
      'trim',
      point(j, outer, 0.14, 0.08),
      point(j + 1, outer, 0.14, 0.08),
      point(j + 1, outer, 0.14, -depth),
      point(j, outer, 0.14, -depth),
      cap,
    );
    if (level >= 2)
      quad4(
        out,
        'trim',
        point(j, 1.15, 0.135, 0.17),
        point(j + 1, 1.15, 0.135, 0.17),
        point(j + 1, 1.2, 0.19, 0.17),
        point(j, 1.2, 0.19, 0.17),
        mold,
      );
  }
}

function supports(out, level) {
  const { center, radius, angles, spring } = site.arcade;
  const points = angles.map((a) => polar(center, radius, a));
  const sides = [5, 9, 12, 14][level];
  for (const [i, p] of points.entries()) {
    const base =
      level === 0
        ? [
            [floor, 0.6, 0.6],
            [spring - 0.31, 0.43, 0.43],
            [spring, 0.64, 0.64],
          ]
        : [
            [floor, 0.72, 0.72],
            [floor + 0.2, 0.72, 0.72],
            [floor + 0.33, 0.5, 0.5],
            [spring - 1.05, 0.45, 0.45],
            [spring - 0.8, 0.57, 0.57],
            [spring - 0.48, 0.51, 0.51],
            [spring - 0.26, 0.69, 0.69],
            [spring, 0.68, 0.68],
          ];
    lathe(out, 'tufa', p, base, sides, stone[i % stone.length]);
    if (level >= 1)
      lathe(
        out,
        'trim',
        p,
        [
          [spring - 0.93, 0.45, 0.45],
          [spring - 0.72, 0.62, 0.62],
          [spring - 0.54, 0.61, 0.61],
        ],
        sides,
        mold,
        { capTop: false },
      );
    if (level >= 2)
      for (let j = 0; j < 6; j++) {
        const q = polar(p, 0.53, (j * Math.PI) / 3 + 0.12);
        lathe(
          out,
          'trim',
          q,
          [
            [spring - 0.84, 0.105, 0.105],
            [spring - 0.73, 0.163, 0.157],
            [spring - 0.52, 0.071, 0.076],
          ],
          4,
          cap,
        );
      }
    if (i + 1 < points.length) arch(out, p, points[i + 1], spring, level, i);
  }
  const fragments = [
    [-12.17, -65.88, 6.1],
    [11.62, -61.23, 7.34],
    [9.39, -77.46, 5.02],
    [2.84, -53.59, 3.34],
    [-11.45, -75.49, 3.62],
  ];
  for (const [x, z, top] of fragments) {
    const base =
      level === 0
        ? [
            [floor, 0.54, 0.54],
            [top, 0.43, 0.43],
          ]
        : [
            [floor, 0.72, 0.72],
            [floor + 0.24, 0.71, 0.71],
            [floor + 0.46, 0.48, 0.48],
            [top - 0.53, 0.39, 0.39],
            [top - 0.29, 0.58, 0.58],
            [top, 0.53, 0.54],
          ];
    lathe(out, 'tufa', [x, z], base, sides, red);
  }
}

function innerRooms(out, level) {
  const sections = [
    [-5.59, -70.6, 2.48, 3.4],
    [5.67, -69.87, 2.23, 3.13],
    [0.14, -61.21, 2.01, 3.19],
    [0.12, -77.22, 2.18, 3.2],
  ];
  for (const [i, [x, z, r, y]] of sections.entries()) {
    const n = level === 0 ? 4 : 7,
      q = Array.from({ length: n + 1 }, (_, j) => polar([x, z], r, Math.PI * (i * 0.5 + j / n)));
    for (const [i, a] of q.slice(0, -1).entries()) {
      const f = wallFace(a, q[i + 1]);
      fbox(out, 'rubble', f, 0, f.length, floor - 0.07, y, -0.33, 0.29, stone[i % stone.length]);
    }
  }
  for (const [i, w] of site.foundations.entries()) {
    if (level === 0 && i % 3 === 1) continue;
    for (const [j, p] of w.path.slice(0, -1).entries()) {
      const q = w.path[j + 1],
        f = wallFace(p.slice(0, 2), q.slice(0, 2));
      const L = f.length,
        top = p[2] + w.height,
        T = q[2] + w.height;
      quad4(
        out,
        'rubble',
        f.P(0, p[2] - 0.27, 0.39),
        f.P(L, q[2] - 0.27, 0.39),
        f.P(L, T, 0.39),
        f.P(0, top, 0.39),
        stone[(i + j) % stone.length],
      );
      quad4(
        out,
        'rubble',
        f.P(L, q[2] - 0.27, -0.39),
        f.P(0, p[2] - 0.27, -0.39),
        f.P(0, top, -0.39),
        f.P(L, T, -0.39),
        dark,
      );
      quad4(
        out,
        'trim',
        f.P(0, top, 0.39),
        f.P(L, T, 0.39),
        f.P(L, T, -0.39),
        f.P(0, top, -0.39),
        cap,
      );
    }
  }
}

function build(out, level) {
  platform(out, withFootprintCaps(out), level);
  supports(out, level);
  innerRooms(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
