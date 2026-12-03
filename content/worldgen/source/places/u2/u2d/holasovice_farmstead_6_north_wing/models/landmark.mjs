/** The north dwelling and attached east barn at Holašovice farmstead No. 6. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.97),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.89),
  brick: surface('trim', 'brick_flemish', 0.96),
};
const t = palette({
  white: 'dddcd2',
  sun: 'e8e7dc',
  side: 'd4d6ca',
  barn: 'd9d9cd',
  ochre: 'bc9b43',
  lightOchre: 'caac5e',
  shadedOchre: 'a78b42',
  clay: 'b97152',
  claySun: 'c07b56',
  clayDark: '9e6247',
  shade: '414843',
  door: '68513e',
  oldDoor: '533d34',
  frame: '745a48',
  cross: 'b4b6a6',
  sill: 'a1a392',
  coarse: '858b8a',
  brick: 'b08e77',
  creamBrick: 'c7ba9d',
  shadePlaster: 'c0bfb4',
});
const {
  plan,
  axes: { right, back },
  base,
} = fit;
const up = [0, 1, 0];
const world = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(world), world(n), uv, c),
    ]),
  );
const P = (p, y) => [p[0], y, p[1]];
const between = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const middle = (pair, u = 0.5) => between(pair[0], pair[1], u);
function edges(out, slot, a, b, normal, lo, hi, color) {
  face(out, slot, [P(a, lo), P(b, lo), P(b, hi), P(a, hi)], normal, color);
}
function wall(out, a, b, normal, eave, color) {
  edges(out, 'plaster', a, b, normal, base, eave, color);
}
function faceSection(a, b, n) {
  const offset = (p, y, d) => [p[0] + n[0] * d, y, p[1] + n[2] * d];
  return {
    point: (f, y, d) => offset(between(a, b, f), y, d),
    panel(out, slot, l, r, y, h, d, color) {
      const pt = (f, at) => offset(between(a, b, f), at, d);
      face(out, slot, [pt(l, y), pt(r, y), pt(r, h), pt(l, h)], n, color);
    },
  };
}
const [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10] = plan;
const attach = between(p2, p3, (p6[1] - p2[1]) / (p3[1] - p2[1]));
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const northerly = (a, b) => [(b[1] - a[1]) / length(a, b), 0, (a[0] - b[0]) / length(a, b)];
const inward = (n) => n.map((v) => -v);
const front = northerly(p9, p10);
// Make the facade outward normal point to the village green.
const west = front[2] < 0 ? front : inward(front);
const court = [-1, 0, 0.064];
const north = [1, 0, 0];
const rear = [0, 0, 1];
const mainEnd = 3.49,
  mainPeak = 8.43;
const rangeEnd = 4.13,
  rangePeak = 7.16;
const barnEnd = 3.68,
  barnPeak = 7.67;
function gable(out, pair, eave, ridge, normal, color, d = 0.0) {
  const edge = pair.map((p) => [p[0] + normal[0] * d, p[1] + normal[2] * d]);
  face(
    out,
    'plaster',
    [P(edge[0], eave - 0.015), P(edge[1], eave - 0.015), P(middle(edge), ridge)],
    normal,
    color,
  );
}
function roof(out, sections, eave, ridge, lod, index) {
  for (const [i, section] of sections.entries()) {
    if (i === 0) continue;
    const last = sections[i - 1];
    for (const j of [0, 1]) {
      const a = P(last[j], eave),
        b = P(section[j], eave);
      const c = P(middle(section), ridge),
        d = P(middle(last), ridge);
      face(out, 'roof', [a, b, c, d], up, index === 0 ? t.claySun : t.clay);
      const a1 = P(last[j], eave - 0.095),
        b1 = P(section[j], eave - 0.095);
      beam(out, 'plaster', a1, b1, 0.116, 0.22, index === 0 ? t.lightOchre : t.shadePlaster);
      if (lod > 1) {
        const count = Math.ceil(length(last[j], section[j]) / (lod === 3 ? 0.34 : 0.71));
        for (let k = 0; k < count; k++) {
          const u = (k + 0.5) / count;
          const low = a.map((v, i) => mix(v, b[i], u) + (i === 1 ? 0.026 : 0));
          const high = d.map((v, i) => mix(v, c[i], u) + (i === 1 ? 0.031 : 0));
          beam(
            out,
            'roof',
            low,
            high,
            lod === 3 ? 0.049 : 0.061,
            0.038,
            k % 19 === 2 ? t.clayDark : k % 7 === 3 ? t.clay : t.claySun,
          );
        }
      }
    }
    if (lod > 0)
      beam(
        out,
        'roof',
        P(middle(last), ridge + 0.034),
        P(middle(section), ridge + 0.034),
        0.133,
        0.105,
        t.clayDark,
      );
  }
}
function accentedWindow(out, f, center, y, w, h, lod, { band = true, upper = false } = {}) {
  const l = center - w / 2,
    r = center + w / 2;
  if (band)
    f.panel(out, 'plaster', l - 0.016, r + 0.016, y - 0.084, y + h + 0.082, 0.042, t.lightOchre);
  f.panel(out, 'wood', l, r, y, y + h, 0.051, t.frame);
  f.panel(out, 'wood', l + 0.009, r - 0.009, y + 0.065, y + h - 0.066, 0.057, t.shade);
  if (lod > 0) {
    f.panel(out, 'wood', center - 0.003, center + 0.003, y + 0.05, y + h - 0.055, 0.069, t.cross);
    f.panel(out, 'wood', l + 0.007, r - 0.007, y + h * 0.48, y + h * 0.54, 0.069, t.cross);
    if (lod > 1) {
      const s = upper ? 0.125 : 0.145;
      beam(
        out,
        'stone',
        f.point(l - 0.018, y - 0.04, s),
        f.point(r + 0.018, y - 0.04, s),
        0.104,
        0.091,
        t.sill,
      );
    }
  }
}
function disk(out, center, radius, f, color, lod, offset = 0.075) {
  const sides = lod < 2 ? 10 : 16;
  const points = Array.from({ length: sides }, (_, i) => {
    const a = (i * 2 * Math.PI) / sides;
    return f.point(
      center[0] + radius[0] * Math.cos(a),
      center[1] + radius[1] * Math.sin(a),
      offset,
    );
  });
  face(out, 'plaster', points, west, color);
}
function facade(out, lod) {
  const v = faceSection(p9, p10, west);
  for (const k of [0.24, 0.5, 0.745]) accentedWindow(out, v, k, 1.22, 0.112, 1.31, lod);
  for (const k of [0.387, 0.619])
    accentedWindow(out, v, k, 4.57, 0.086, 1.04, lod, { upper: true });
  if (lod > 0) {
    disk(out, [0.5, 5.99], [0.027, 0.25], v, t.lightOchre, lod);
    disk(out, [0.5, 5.99], [0.017, 0.156], v, t.white, lod, 0.082);
    const a = v.point(0.462, 6.64, 0.073),
      b = v.point(0.535, 6.64, 0.073);
    face(out, 'plaster', [a, b, v.point(0.5, 7.18, 0.076)], west, t.ochre);
    face(
      out,
      'wood',
      [v.point(0.479, 6.72, 0.086), v.point(0.519, 6.72, 0.086), v.point(0.5, 7.04, 0.086)],
      west,
      t.shade,
    );
    if (lod > 1)
      for (const k of [-2, -1, 0, 1, 2]) {
        beam(
          out,
          'plaster',
          v.point(0.5 + 0.014 * k, 7.03, 0.079),
          v.point(0.5 + 0.022 * k, 7.43 - Math.abs(k) * 0.08, 0.083),
          0.044,
          0.046,
          t.ochre,
        );
      }
    if (lod === 3) {
      for (const k of [0.24, 0.5, 0.745]) {
        const box = Array.from({ length: 7 }, (_, j) => k + (j - 3) * 0.013);
        beam(
          out,
          'wood',
          v.point(k - 0.06, 1.21, 0.17),
          v.point(k + 0.06, 1.21, 0.17),
          0.182,
          0.16,
          t.oldDoor,
        );
        for (const [j, q] of box.entries()) {
          const point = v.point(q, 1.31 + 0.027 * (j % 3), 0.18);
          block(
            out,
            'plaster',
            point[0] - 0.056,
            point[1],
            point[2] - 0.035,
            0.114,
            0.092,
            0.096,
            palette({ red: j % 4 === 2 ? 'bd4937' : '943635' }).red,
          );
        }
      }
    }
  }
  const [a, b] = [v.point(0, mainEnd, 0.085), v.point(1, mainEnd, 0.085)];
  beam(out, 'plaster', a, b, 0.105, 0.17, t.ochre);
  for (const q of [a, b])
    beam(out, 'plaster', q, v.point(0.5, mainPeak, 0.071), 0.133, 0.198, t.ochre);
}
function mainHouse(out, lod) {
  wall(out, p9, p10, west, mainEnd, t.sun);
  gable(out, [p9, p10], mainEnd, mainPeak, west, t.sun);
  wall(out, p10, p0, north, mainEnd, t.side);
  wall(out, p0, p8, rear, mainEnd, t.white);
  gable(out, [p8, p0], mainEnd, mainPeak, rear, t.white);
  wall(out, p8, p9, court, mainEnd, t.white);
  const s = faceSection(p9, p8, court),
    n = faceSection(p10, p0, north);
  for (const k of [0.23, 0.64]) {
    accentedWindow(out, s, k, 0.86, 0.104, 1.14, lod, { band: false });
    if (lod > 0) accentedWindow(out, n, k, 0.78, 0.09, 1.13, lod, { band: false });
  }
  const expanded = [
    [p9[0] - 0.15, p9[1] - 0.07],
    [p10[0] + 0.15, p10[1] - 0.07],
  ];
  roof(
    out,
    [
      expanded,
      [
        [p8[0] - 0.19, p8[1] - 0.015],
        [p0[0] + 0.15, p0[1] - 0.015],
      ],
    ],
    mainEnd + 0.004,
    mainPeak,
    lod,
    0,
  );
  facade(out, lod);
  const yAt = (x) =>
    mainEnd + ((x - p9[0] + 0.16) / (middle(expanded)[0] - p9[0] + 0.16)) * (mainPeak - mainEnd);
  const camber = (c, n, u) => [mix(c[0], n[0], u), mix(c[1], n[1], u)];
  for (const u of [0.31, 0.57, 0.83]) {
    const point = camber(p9, p8, u);
    const x = point[0] + 1.86,
      z = point[1],
      y = yAt(x) - 0.24;
    const width = lod ? 1.12 : 0.96,
      h = 1.05,
      hPeak = 1.61,
      d = 1.22;
    const a = [x, z - width / 2],
      b = [x, z + width / 2],
      v = faceSection(a, b, court);
    edges(out, 'plaster', a, b, court, y, y + h, t.white);
    gable(out, [a, b], y + h, y + hPeak, court, t.white);
    const top = [x, y + hPeak, z];
    for (const k of [-1, 1]) {
      const outer = [x, y + h, z + (k * (width + 0.1)) / 2];
      const end = [x + d, y + h + 0.55, z + (k * (width - 0.07)) / 2];
      face(out, 'roof', [outer, end, [x + d, y + hPeak + 0.33, z], top], up, t.claySun);
      face(
        out,
        'plaster',
        [[x, y, outer[2]], outer, end, [x + d, y + 0.7, end[2]]],
        [0, 0, k],
        t.shadePlaster,
      );
      if (lod > 0) beam(out, 'plaster', outer, top, 0.081, 0.073, t.ochre);
    }
    if (lod > 0) {
      v.panel(out, 'wood', 0.31, 0.69, y + 0.192, y + 0.83, 0.047, t.oldDoor);
      if (lod > 1) v.panel(out, 'wood', 0.48, 0.53, y + 0.23, y + 0.79, 0.06, t.cross);
    }
  }
  if (lod > 0) {
    const [x, z] = middle([between(p10, p0, 0.35), between(p9, p8, 0.35)], 0.33);
    block(out, 'brick', x - 0.257, 6.6, z - 0.24, 0.534, 1.63, 0.47, t.brick);
    block(out, 'stone', x - 0.31, 8.23, z - 0.295, 0.63, 0.14, 0.58, t.sill);
    block(out, 'roof', x - 0.31, 8.41, z - 0.3, 0.63, 0.13, 0.6, t.clayDark);
  }
}
function litBrickArch(out, faceAt, center, width, spring, rise, lod) {
  if (lod < 1) return;
  const n = lod === 3 ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const f = (j, s) => {
      const angle = Math.PI * (1 - j / n);
      return faceAt.point(
        center + (width + s * 0.012) * Math.cos(angle),
        spring + (rise + s * 0.1) * Math.sin(angle),
        0.058 + (i % 2) * 0.003,
      );
    };
    face(
      out,
      'brick',
      [f(i, 0), f(i + 1, 0), f(i + 1, 1), f(i, 1)],
      court,
      i % 3 ? t.creamBrick : t.brick,
    );
  }
}
function longWing(out, lod) {
  const atNorth = [p0, p1, p2, attach];
  const atSouth = [
    p7,
    ...[p1, p2].map((p) => between(p7, p6, (p[1] - p7[1]) / (p6[1] - p7[1]))),
    p6,
  ];
  for (let i = 1; i < atNorth.length; i++) {
    wall(out, atNorth[i - 1], atNorth[i], north, rangeEnd, t.side);
    wall(out, atSouth[i - 1], atSouth[i], court, rangeEnd, t.white);
  }
  wall(out, p7, p0, west, rangeEnd, t.white);
  gable(out, [p7, p0], rangeEnd, rangePeak, west, t.white);
  wall(out, p6, attach, rear, rangeEnd, t.white);
  gable(out, [p6, attach], rangeEnd, rangePeak, rear, t.white);
  roof(
    out,
    atNorth.map((p, i) => [
      [atSouth[i][0] - 0.18, atSouth[i][1]],
      [p[0] + 0.18, p[1]],
    ]),
    rangeEnd,
    rangePeak,
    lod,
    1,
  );
  const f = faceSection(p7, p6, court);
  for (const [i, c] of [0.1, 0.2, 0.313, 0.422, 0.539, 0.667, 0.781, 0.897].entries()) {
    const low = mix(-0.34, -1.5, c);
    if (i === 0 || i === 3 || i === 7) {
      const w = i === 3 ? 0.049 : 0.027;
      f.panel(
        out,
        'brick',
        c - w - 0.009,
        c + w + 0.009,
        low + 0.11,
        low + 2.52,
        0.04,
        t.creamBrick,
      );
      f.panel(out, 'wood', c - w, c + w, low + 0.14, low + 2.3, 0.051, t.oldDoor);
      litBrickArch(out, f, c, w + 0.006, low + 2.4, 0.22, lod);
      if (lod > 1 && i === 3)
        f.panel(out, 'wood', c - 0.004, c + 0.004, low + 0.16, low + 2.25, 0.06, t.frame);
    } else {
      accentedWindow(out, f, c, low + 0.87, 0.032, 1.08, lod, { band: false });
      litBrickArch(out, f, c, 0.02, low + 2.0, 0.142, lod);
    }
    if (i < 6) {
      const w = i % 2 ? 0.021 : 0.028;
      f.panel(out, 'wood', c - w, c + w, 2.18, 3.58, 0.032, i % 2 ? t.oldDoor : t.shade);
      if (lod > 1) f.panel(out, 'wood', c - 0.002, c + 0.002, 2.2, 3.54, 0.052, t.frame);
    }
  }
}
function barn(out, lod) {
  const front = [p5, p4],
    end = [attach, p3];
  wall(out, p5, p4, [-1, 0, 0], barnEnd, t.barn);
  gable(out, front, barnEnd, barnPeak, [-1, 0, 0], t.barn);
  wall(out, p3, attach, [1, 0, 0], barnEnd, t.barn);
  gable(out, end, barnEnd, barnPeak, [1, 0, 0], t.barn);
  wall(out, p4, p3, rear, barnEnd, t.shadePlaster);
  wall(out, p5, p6, west, barnEnd, t.white);
  wall(out, p6, attach, west, barnEnd, t.white);
  const seam = (p6[0] - p5[0]) / (attach[0] - p5[0]);
  roof(
    out,
    [
      [
        [p5[0], p5[1] - 0.21],
        [p4[0], p4[1] + 0.19],
      ],
      [
        [p6[0], p6[1] - 0.2],
        [mix(p4[0], p3[0], seam), mix(p4[1], p3[1], seam) + 0.19],
      ],
      [
        [attach[0], attach[1] - 0.18],
        [p3[0], p3[1] + 0.18],
      ],
    ],
    barnEnd,
    barnPeak,
    lod,
    2,
  );
  const f = faceSection(p5, p6, west);
  f.panel(out, 'wood', 0.29, 0.61, -1.39, 1.78, 0.055, t.oldDoor);
  if (lod > 0) {
    f.panel(out, 'plaster', 0.25, 0.65, 1.8, 1.92, 0.049, t.shadePlaster);
    f.panel(out, 'wood', 0.446, 0.454, -1.39, 1.76, 0.081, t.frame);
    const side = faceSection(p3, p4, rear);
    side.panel(out, 'wood', 0.39, 0.64, -1.35, 2.19, 0.047, t.oldDoor);
    if (lod > 1)
      for (const u of [0.34, 0.395, 0.46, 0.525, 0.59])
        f.panel(out, 'wood', u - 0.003, u + 0.003, -1.39, 1.75, 0.064, t.frame);
  }
}
function plinth(out) {
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      b = plan[j];
    const along = northerly(a, b);
    const outwards = along;
    const pa = [a[0] + outwards[0] * 0.014, a[1] + outwards[2] * 0.014];
    const pb = [b[0] + outwards[0] * 0.014, b[1] + outwards[2] * 0.014];
    const cap = 0.24;
    face(
      out,
      'stone',
      [P(pa, base), P(pb, base), P(pb, fit.grade[j] + cap), P(pa, fit.grade[i] + cap)],
      outwards,
      t.coarse,
    );
  }
}
function build(out, lod) {
  const o = rotate(out);
  mainHouse(o, lod);
  longWing(o, lod);
  barn(o, lod);
  plinth(o);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
