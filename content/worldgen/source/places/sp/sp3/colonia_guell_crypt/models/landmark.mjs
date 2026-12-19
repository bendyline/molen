import { readFileSync } from 'node:fs';
import {
  areaSign,
  at,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  block: surface('wall', 'stone_basalt_raw', 0.89),
  brick: surface('wall', 'brick', 0.85),
  deck: surface('roof', 'stone_limestone_raw', 0.84),
  lime: surface('trim', 'plaster_lime', 0.87),
  tessera: surface('trim', 'tile_mosaic', 0.71),
  glass: surface('trim', 'tile_glazed', 0.42, 0.05),
  metal: surface('trim', 'metal_painted', 0.72, 0.23),
};
const C = palette({
  rubble: '82705a',
  basalt: '6c6660',
  shade: '57473a',
  dark: '2f2d28',
  cream: 'dbcfac',
  roof: 'd2cabb',
  mortar: 'a29277',
  brick: 'a88262',
  warm: 'b18d68',
  tan: 'bca07a',
  light: 'cec0a1',
  old: 'a4a494',
  olive: '788774',
  cobalt: '315b94',
  turquoise: '3d8c91',
  sea: '74aaa3',
  rose: 'b76979',
  gold: 'caae54',
  green: '80a466',
  purple: '6d5988',
  lead: '494640',
});
const {
  axis: [U, V],
  outline,
  coreRing,
  porchRing,
  cryptFront,
  outsideGrade,
  towerCentre,
  roofElevation: DECK,
  entranceFloor: FLOOR,
} = JSON.parse(readFileSync(new URL('../crypt-plan.json', import.meta.url), 'utf8'));
const sign = areaSign(coreRing),
  TAU = 2 * Math.PI,
  down = [0, -1, 0];
const turn = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const noise = (i, j, k = 0) =>
  ((((i * 631 + j * 163 + k * 389 + i * j * 101 + 347) % 1499) + 1499) % 1499) / 1499;
const circular = (x, z, y, r, a) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
const grade = new Map(outline.map((p, i) => [p.join(','), outsideGrade[i]]));
const pavers = [C.roof, C.cream, C.light, C.old];
const tileColors = [
  C.light,
  C.cream,
  C.cobalt,
  C.turquoise,
  C.sea,
  C.rose,
  C.gold,
  C.purple,
  C.green,
];
const pigment = [
  C.cobalt,
  C.cobalt,
  C.turquoise,
  C.sea,
  C.gold,
  C.green,
  C.cobalt,
  C.rose,
  C.purple,
  C.gold,
  C.turquoise,
  C.sea,
];

function wrapped(out) {
  return {
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(turn), turn(normal), uv, color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(turn), turn(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(turn), turn(normal), uv, color);
    },
  };
}
function planar(out, role, ring, holes, point, normal, color) {
  const coords = ring.concat(...holes);
  let start = ring.length;
  const offsets = holes.map((hole) => {
    const old = start;
    start += hole.length;
    return old;
  });
  const ids = earcut(coords.flat(), offsets);
  for (let i = 0; i < ids.length; i += 3) {
    const tri = ids.slice(i, i + 3).map((k) => coords[k]);
    const [[a, b], [c, d], [e, f]] = tri;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 0.000009)
      face(out, role, tri.map(point), normal, color);
  }
}
const horizontal = (out, role, ring, y, color, normal = up) =>
  planar(out, role, ring, [], (p) => at(p, y), normal, color);
function band(out, role, wall, a, b, lo, hi, color, offset = 0) {
  face(
    out,
    role,
    [
      wall.p(a, lo[0], offset),
      wall.p(b, lo[1], offset),
      wall.p(b, hi[1], offset),
      wall.p(a, hi[0], offset),
    ],
    wall.normal,
    color,
  );
}
function sidewall(out, role, wall, bottom, top, loops, color) {
  planar(
    out,
    role,
    [
      [0, bottom[0]],
      [wall.length, bottom[1]],
      [wall.length, top[1]],
      [0, top[0]],
    ],
    loops,
    ([x, y]) => wall.p(x, y),
    wall.normal,
    color,
  );
}
function circleArc(cx, cy, rx, ry, n, lens = false) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * TAU) / n,
      c = Math.cos(a),
      s = Math.sin(a);
    return [cx + rx * c * (lens ? 0.55 + 0.45 * Math.abs(c) : 1), cy + ry * s];
  });
}
function archedTop(center, rx, bottom, knee, crown, n) {
  return [
    [center - rx, bottom],
    [center + rx, bottom],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [center + rx * Math.cos(a), knee + (crown - knee) * Math.sin(a)];
    }),
  ];
}
function window(out, wall, outer, inner, lod, index, cy) {
  for (const [[a, b], i] of pairs(closed(outer)).map((v, i) => [v, i])) {
    const next = (i + 1) % inner.length;
    const p = (g, offset = 0) => wall.p(...g, offset);
    const rim = tint(
      C.cream,
      tileColors[Math.floor(noise(i, index) * tileColors.length)],
      lod > 1 ? 0.43 : 0.12,
    );
    const faceNormal = wall.normal;
    face(
      out,
      'tessera',
      [p(a, 0.056), p(b, 0.056), p(inner[next], -0.32), p(inner[i], -0.32)],
      faceNormal,
      rim,
    );
    const center = p([wall.length * 0.5, cy], -0.347);
    const glass = tint(pigment[i % pigment.length], C.dark, 0.36 + noise(i, index, 2) * 0.38);
    face(out, 'glass', [p(inner[i], -0.346), p(inner[next], -0.346), center], faceNormal, glass);
    if (lod < 2) continue;
    const mid = (g, h, t) => g.map((v, j) => mix(v, h[j], t));
    const tileA = mid(a, b, 0.15),
      tileB = mid(a, b, 0.86);
    const nearA = mid(a, inner[i], 0.37),
      nearB = mid(b, inner[next], 0.38);
    face(
      out,
      'glass',
      [
        p(tileA, 0.032),
        p(tileB, 0.032),
        p(mid(nearA, nearB, 0.74), -0.08),
        p(mid(nearA, nearB, 0.21), -0.08),
      ],
      faceNormal,
      tint(rim, pigment[(i + 2 * index) % pigment.length], 0.4),
    );
    if (i % 2 === 0) tube(out, 'metal', p(inner[i], -0.296), center, 0.017, C.lead, 4);
  }
  if (lod > 1) {
    const p = (delta, y) => wall.p(wall.length * 0.5 + delta, y, -0.283);
    const radius = (inner[0][0] - wall.length * 0.5) * 0.89;
    const yScale = inner[inner.length / 4][1] - cy;
    for (const a of [-0.57, 0, 0.57]) {
      tube(
        out,
        'metal',
        p(a * radius, cy - yScale * 0.7),
        p(a * radius, cy + yScale * 0.7),
        0.018,
        C.lead,
        4,
      );
      tube(
        out,
        'metal',
        p(-radius * 0.86, cy + a * yScale),
        p(radius * 0.86, cy + a * yScale),
        0.019,
        C.lead,
        4,
      );
    }
  }
}
function rockwork(out, wall, lo, hi, holes, lod, index, role = 'block') {
  if (lod < 2) return;
  const width = lod === 3 ? 0.259 : 0.49,
    height = lod === 3 ? 0.134 : 0.259;
  for (let j = 0; j < Math.floor((hi - lo) / height); j++) {
    const y = lo + (j + 0.14) * height;
    for (let i = 0; i < Math.ceil(wall.length / width); i++) {
      const u = (i + (j % 2) * 0.39) * width + 0.018;
      if (u > 0.006 + wall.length - width * 0.9) continue;
      const n = noise(i, j, index + 5),
        vv = u + width * (0.69 + n * 0.23);
      const dy = 0.59 + noise(i + 3, j, index) * 0.34;
      const intersects = holes.some((h) => insideWindowBox(h, u, vv, y, y + dy * height));
      if (intersects || (lod === 2 && (i + j) % 2 !== 0)) continue;
      const dp = 0.016 + 0.031 * n;
      const p = (a, b, d = dp) => wall.p(a, b, d);
      const left = p(u, y + height * 0.2),
        bottom = p(u + width * 0.145, y),
        lower = p(vv, y + height * 0.13);
      const right = p(vv - width * 0.07, y + height * dy),
        upper = p(u + width * 0.23, y + height * 0.98 * dy);
      const palette = [C.rubble, C.basalt, C.mortar, C.warm, C.tan, C.olive];
      const color = tint(
        palette[Math.floor(n * palette.length)],
        role === 'brick' ? C.warm : C.rubble,
        0.35,
      );
      face(out, role, [left, bottom, lower, right, upper], wall.normal, color);
      if (lod === 3 && j % 2 === 0) {
        face(
          out,
          role,
          [bottom, lower, p(vv, y + height * 0.13, 0.007), p(u + width * 0.145, y, 0.007)],
          up,
          tint(color, C.shade, 0.37),
        );
      }
    }
  }
}
function insideWindowBox(points, left, right, bottom, top) {
  const plus = 0.028,
    yMid = (bottom + top) * 0.5;
  const ys = points.map((p) => p[1]);
  if (yMid < Math.min(...ys) - plus || yMid > Math.max(...ys) + plus) return false;
  const xs = points.map((p) => p[0]);
  return left < Math.max(...xs) + plus && right > Math.min(...xs) - plus;
}
function setupWall(out, lod) {
  const frontCount = cryptFront.length - 1;
  let eyeIndex = 0;
  for (const [[a, b], i] of pairs(closed(coreRing)).map((v, i) => [v, i])) {
    const wall = edge(a, b, sign);
    const nativeA = grade.get(a.join(',')),
      nativeB = grade.get(b.join(','));
    const bottom = [
      Math.min(FLOOR - 0.11, (nativeA ?? FLOOR) - 0.25),
      Math.min(FLOOR - 0.11, (nativeB ?? FLOOR) - 0.25),
    ];
    const wallTop = [DECK, DECK];
    const isEntry = i === 2;
    const door =
      i === 2
        ? archedTop(
            wall.length * 0.5,
            1.27,
            FLOOR + 0.055,
            -0.03,
            0.83,
            lod === 0 ? 4 : lod === 1 ? 6 : 12,
          )
        : null;
    const localGrade = Math.max(nativeA ?? FLOOR, nativeB ?? FLOOR);
    const isEye =
      (lod > 0 || i % 2 === 0) &&
      i >= frontCount &&
      wall.length > 1.49 &&
      localGrade < 2.83 &&
      !(a[0] > 9.8 && a[1] > 8.5);
    const eyeY = Math.max(1.51, localGrade + 1.15),
      outerRy = localGrade > 1 ? 0.93 : 1.52;
    const eyeX = wall.length * 0.5,
      outerRx = Math.min(1.3, wall.length * 0.46);
    const segments = [4, 8, 16, 24][lod];
    const outer = isEye ? circleArc(eyeX, eyeY, outerRx, outerRy, segments, true) : null;
    const inner = isEye
      ? circleArc(eyeX, eyeY - 0.014, outerRx * 0.67, outerRy * 0.71, segments, true)
      : null;
    const lowerColor = tint(C.rubble, C.shade, noise(i, 5) * 0.27);
    sidewall(out, 'block', wall, bottom, wallTop, door ? [door] : outer ? [outer] : [], lowerColor);
    rockwork(
      out,
      wall,
      Math.max(FLOOR, localGrade - 0.31),
      DECK - 0.22,
      door ? [door] : outer ? [outer] : [],
      lod,
      i,
    );
    if (outer) window(out, wall, outer, inner, lod, eyeIndex++, eyeY);
    if (!isEye && !isEntry && wall.length > 0.6 && lod >= 1)
      band(
        out,
        'brick',
        wall,
        0,
        wall.length,
        [DECK - 0.89, DECK - 0.89],
        [DECK, DECK],
        tint(C.brick, C.rubble, 0.35),
        0.014,
      );
    if (isEntry) {
      const outLine = archedTop(
        wall.length * 0.5,
        1.48,
        FLOOR + 0.057,
        -0.03,
        1.07,
        lod === 0 ? 4 : lod === 1 ? 6 : 12,
      );
      planar(out, 'metal', door, [], ([u, y]) => wall.p(u, y, -0.21), wall.normal, C.dark);
      for (const [[a, b], j] of pairs(closed(outLine)).map((v, i) => [v, i])) {
        const k = (j + 1) % door.length;
        if (j === 0) continue;
        face(
          out,
          'brick',
          [
            wall.p(...a, 0.038),
            wall.p(...b, 0.038),
            wall.p(...door[k], -0.08),
            wall.p(...door[j], -0.08),
          ],
          wall.normal,
          tint(C.warm, C.tan, noise(j, i) * 0.52),
        );
      }
      if (lod > 1) {
        const center = wall.length * 0.5;
        const stamp = (sx, sy, k) =>
          face(
            out,
            'tessera',
            [
              wall.p(center + sx - 0.06, sy, 0.076),
              wall.p(center + sx + 0.04, sy - 0.031, 0.076),
              wall.p(center + sx + 0.059, sy + 0.065, 0.076),
            ],
            wall.normal,
            tileColors[k % tileColors.length],
          );
        for (let j = 0; j < 9; j++)
          for (let k = -7; k <= 7; k++) {
            const x = k * 0.128,
              y = 1.03 + j * 0.128;
            if (Math.abs(x) < 1.13 - j * 0.073) stamp(x, y, Math.abs(k) + 3 * j);
          }
      }
    }
    if (lod > 1) {
      band(
        out,
        'lime',
        wall,
        0,
        wall.length,
        [DECK - 0.068, DECK - 0.068],
        [DECK + 0.06, DECK + 0.06],
        C.cream,
        0.037,
      );
      const keep = (i % 3 === 0 && wall.length > 1.3) || (i % 2 === 0 && wall.length > 0.81);
      if (!keep) continue;
      for (const sign of [-1, 1]) {
        const u = wall.length * 0.5 + sign * wall.length * 0.34;
        const low = Math.max(localGrade, DECK - 0.62);
        face(
          out,
          'brick',
          [
            wall.p(u - 0.1, low, 0.037),
            wall.p(u + 0.13, low, 0.037),
            wall.p(u + 0.09, DECK + 0.29, 0.058),
            wall.p(u - 0.085, DECK + 0.22, 0.045),
          ],
          wall.normal,
          C.warm,
        );
      }
    }
  }
  horizontal(out, 'deck', coreRing, DECK + 0.009, C.roof);
}
const interpolate = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const outerRim = [
  outline[8],
  outline[9],
  outline[10],
  [0.08, outline[10][1]],
  outline[11],
  outline[12],
];
const porchBack = [
  outline[8],
  [-6.47, 10.91],
  [-3.49, 9.95],
  [0.01, 10.2],
  [5.56, 11.04],
  outline[12],
];
const postFeet = [
  [-7.93, 13.49],
  [-5.62, 15.83],
  [0.09, 15.98],
  [4.78, 15.89],
  [7.74, 13.42],
  [-2.7, 12.24],
  [3.03, 12.7],
];
function post(out, lod, [x, z], index) {
  const span = [
    [outerRim[1][0] + 0.13, outerRim[1][1] - 0.26],
    [outerRim[2][0] + 0.28, outerRim[2][1] - 0.26],
    [outerRim[3][0] - 0.08, outerRim[3][1] - 0.27],
    [outerRim[4][0] - 0.26, outerRim[4][1] - 0.2],
    [outerRim[5][0] - 1.12, outerRim[5][1] + 0.59],
    [-3.11, 11.6],
    [3.45, 12.19],
  ][index];
  const top = index === 4 ? 1.49 : index < 5 ? 1.02 : 2.28;
  const r = index % 3 === 0 ? 0.3 : 0.38;
  const segments = [4, 5, 8, 12][lod];
  const sections =
    lod < 2
      ? [
          [FLOOR, r],
          [top, r * 0.84],
        ]
      : [
          [FLOOR, r * 1.09],
          [FLOOR + 0.26, r],
          [0.2, r * 0.83],
          [top, r * 0.97],
        ];
  const p = (h, d, a, i) =>
    circular(
      mix(x, span[0], (h - FLOOR) / (top - FLOOR)),
      mix(z, span[1], (h - FLOOR) / (top - FLOOR)),
      h,
      d * (0.94 + noise(i, index, 2) * 0.12),
      a,
    );
  for (const [[a, r], [b, s]] of pairs(sections))
    for (let i = 0; i < segments; i++) {
      const u = (i * TAU) / segments,
        v = ((i + 1) * TAU) / segments;
      const faceColor = tint(index % 3 === 0 ? C.tan : C.basalt, C.shade, noise(i, index) * 0.24);
      face(
        out,
        index % 3 === 0 ? 'brick' : 'block',
        [
          p(a, r, u, i),
          p(a, r, v, i + 1 === segments ? 0 : i + 1),
          p(b, s, v, i + 1 === segments ? 0 : i + 1),
          p(b, s, u, i),
        ],
        [Math.cos((u + v) / 2), 0, Math.sin((u + v) / 2)],
        faceColor,
      );
    }
}
function porch(out, lod) {
  horizontal(out, 'deck', porchRing, FLOOR, C.light);
  const facets = [2, 4, 6, 12][lod],
    depth = [1, 2, 5, 10][lod];
  const innerHeight = 3.58,
    outerHeight = 2.36;
  for (let k = 0; k < outerRim.length - 1; k++) {
    const A = outerRim[k],
      B = outerRim[k + 1],
      D = porchBack[k],
      E = porchBack[k + 1];
    const tintIndex = noise(k, 5) * 0.36;
    function y(u, v, top) {
      const arch = Math.sin(Math.PI * u);
      return top
        ? mix(outerHeight, innerHeight, v) + arch * 0.13 * Math.sin(Math.PI * v)
        : mix(0.79, 2.38, v) +
            arch * (1.38 - 0.72 * v) +
            Math.sin(v * Math.PI) * (arch - 0.35) * 0.41;
    }
    const point = (u, v, top) =>
      at(interpolate(interpolate(A, B, u), interpolate(D, E, u), v), y(u, v, top));
    for (let j = 0; j < facets; j++) {
      const a = j / facets,
        b = (j + 1) / facets;
      for (let i = 0; i < depth; i++) {
        const c = i / depth,
          d = (i + 1) / depth;
        for (const top of [false, true]) {
          const vertices = [point(a, c, top), point(b, c, top), point(b, d, top), point(a, d, top)];
          const color = top
            ? tint(C.light, C.cream, tintIndex)
            : tint(C.brick, C.tan, 0.24 + 0.17 * noise(i, j + k * facets));
          face(out, top ? 'deck' : 'brick', vertices, top ? up : down, color);
        }
      }
      if (k !== 0 && k !== outerRim.length - 2)
        face(
          out,
          'brick',
          [point(a, 0, false), point(b, 0, false), point(b, 0, true), point(a, 0, true)],
          [0, 0, 1],
          C.warm,
        );
      if (lod > 0) {
        const end = point(a, 0, false),
          next = point(b, 0, false);
        // The narrow masonry vees remain visible at the underside of the roof arches.
        if (lod === 3) tube(out, 'brick', end, next, 0.048, tint(C.warm, C.light, 0.38), 4);
      }
    }
    if (lod > 1) {
      for (const u of k === 0 || k === outerRim.length - 2 ? [0.52] : [0.055, 0.5, 0.945]) {
        const path = Array.from({ length: depth + 1 }, (_, j) =>
          point(u, j / depth, false).map((v, i) => (i === 1 ? v - 0.055 : v)),
        );
        for (const [a, b] of pairs(path))
          if (Math.hypot(...a.map((v, i) => v - b[i])) > 0.025)
            tube(out, 'brick', a, b, 0.076, C.tan, 5);
      }
    }
  }
  for (const [i, p] of postFeet.entries()) post(out, lod, p, i);
}
function tower(out, lod) {
  const [x, z] = towerCentre,
    r = 1.4,
    n = 8,
    roof = 9.17;
  const ring = Array.from({ length: n }, (_, i) => {
    const [u, , v] = circular(x, z, 0, r, (TAU * i) / n + Math.PI / 8);
    return [u, v];
  });
  const base = 3.04,
    top = roof + (lod === 3 ? 0.047 : 0);
  for (const [[a, b], i] of pairs(closed(ring)).map((q, i) => [q, i])) {
    const wall = edge(a, b, 1),
      height = top - (i % 3) * 0.018,
      mouth = i % 2 === 0;
    const hole = mouth
      ? archedTop(
          wall.length * 0.5,
          wall.length * 0.294,
          6.45,
          8.23,
          8.72,
          lod === 0 ? 3 : lod === 1 ? 5 : 8,
        )
      : null;
    sidewall(
      out,
      'block',
      wall,
      [base, base],
      [height, height],
      hole ? [hole] : [],
      tint(C.rubble, C.warm, 0.35 + 0.31 * noise(i, 3)),
    );
    const c = wall.normal.map((v) => -v);
    planar(
      out,
      'brick',
      [
        [0, DECK],
        [wall.length, DECK],
        [wall.length, height],
        [0, height],
      ],
      hole ? [hole] : [],
      ([a, b]) => wall.p(a, b, -0.21),
      c,
      C.brick,
    );
    if (hole) {
      for (const [a, b] of pairs(closed(hole))) {
        const ref = [a[1] - b[1], 0, b[0] - a[0]];
        // Vertical windows penetrate through the tower masonry; the intrados reveals its mass.
        face(
          out,
          'brick',
          [wall.p(...a), wall.p(...b), wall.p(...b, -0.21), wall.p(...a, -0.21)],
          Math.abs(a[1] - b[1]) < 0.0001
            ? up
            : [ref[0] * wall.normal[2], ref[2], -ref[0] * wall.normal[0]],
          C.tan,
        );
      }
    }
    rockwork(out, wall, base + 0.035, height - 0.05, hole ? [hole] : [], lod, i + 121);
    face(
      out,
      'block',
      [
        wall.p(0, height),
        wall.p(wall.length, height),
        wall.p(wall.length, height, -0.21),
        wall.p(0, height, -0.21),
      ],
      up,
      C.rubble,
    );
  }
  horizontal(out, 'brick', ring, 6.49, C.shade);
  if (lod > 1) {
    tube(out, 'metal', [x - 1.02, 8.04, z], [x + 1.02, 8.04, z], 0.094, C.lead, 6);
    const profile = [
      [7.05, 0.34],
      [7.08, 0.33],
      [7.23, 0.26],
      [7.57, 0.15],
      [7.69, 0.071],
      [8.03, 0.045],
    ];
    for (const [[y, r], [Y, R]] of pairs(profile))
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          b = ((i + 1) * TAU) / 12;
        face(
          out,
          'metal',
          [
            circular(x, z, y, r, a),
            circular(x, z, y, r, b),
            circular(x, z, Y, R, b),
            circular(x, z, Y, R, a),
          ],
          [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
          tint(C.lead, C.tan, 0.38),
        );
      }
  }
}
function terrace(out, lod) {
  const steps = lod === 0 ? 2 : lod === 1 ? 5 : 12;
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps;
    const stepZ = mix(15.78, 10.33, a),
      stepBack = mix(15.78, 10.33, b);
    const x = mix(-2.84, -1.94, a),
      X = mix(0.85, 1.31, a);
    const y = mix(2.42, DECK, b);
    const ring = [
      [x, stepZ],
      [X, stepZ],
      [X, stepBack],
      [x, stepBack],
    ];
    horizontal(out, 'deck', ring, y, pavers[i % pavers.length]);
    const wall = edge(ring[0], ring[1], sign);
    band(
      out,
      'deck',
      wall,
      0,
      wall.length,
      [mix(2.42, DECK, a), mix(2.42, DECK, a)],
      [y, y],
      C.cream,
    );
  }
  if (lod < 1) return;
  for (const [[a, b], i] of pairs(closed(coreRing)).map((p, i) => [p, i])) {
    if (i % 2 && lod === 1) continue;
    const w = edge(a, b, sign);
    const offset = -0.18;
    if (w.length < 0.87) continue;
    const top = DECK + 0.64,
      sections =
        i === 2
          ? [
              [0, 0.22],
              [0.81, 1],
            ]
          : [[0, 1]];
    for (const [u, v] of sections) {
      const length = w.length * (v - u),
        segments = Math.ceil(length / (lod === 3 ? 0.71 : 1.47));
      for (let j = 0; j < segments; j++) {
        const pos = w.length * u + (length * (j + 0.17)) / segments;
        tube(out, 'metal', w.p(pos, DECK, offset), w.p(pos, top, offset), 0.019, C.lead, 4);
      }
      tube(
        out,
        'metal',
        w.p(w.length * u, top, offset),
        w.p(w.length * v, top, offset),
        0.019,
        C.lead,
        4,
      );
    }
  }
  if (lod < 2) return;
  const vents = [
    [-5.2, -6.8],
    [1.3, -13.02],
    [6.03, -3.21],
    [-2.28, 1.93],
    [4.75, 2.14],
    [-5.88, 5.64],
    [4.12, -9.47],
    [-4.55, -12.71],
  ];
  for (const [i, [x, z]] of vents.entries()) {
    const ring = Array.from({ length: lod === 3 ? 10 : 6 }, (_, j) => {
      const [u, , v] = circular(x, z, 0, 0.27, (j * TAU) / (lod === 3 ? 10 : 6));
      return [u, v];
    });
    for (const [a, b] of pairs(closed(ring)))
      band(
        out,
        'deck',
        edge(a, b, 1),
        0,
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        [DECK, DECK],
        [DECK + 0.12, DECK + 0.12],
        C.old,
      );
    horizontal(out, 'metal', ring, DECK + 0.122, i % 2 ? C.lead : C.olive);
  }
}
function build(raw, lod) {
  const out = wrapped(raw);
  setupWall(out, lod);
  porch(out, lod);
  tower(out, lod);
  terrace(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
