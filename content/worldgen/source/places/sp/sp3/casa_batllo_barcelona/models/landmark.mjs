import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { MATERIAL_REPEAT_METERS } from '../../../../../../../../packages/worldgen/scripts/standard-materials.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const surface = (slot, graph, roughness, metallic = 0) => ({ slot, graph, roughness, metallic });
export const surfaces = {
  stone: surface('wall', 'stone_marble', 0.87),
  plaster: surface('wall', 'plaster_lime', 0.89),
  mosaic: surface('trim', 'tile_mosaic', 0.57),
  tile: surface('roof', 'tile_glazed', 0.62, 0.024),
  glass: surface('window', 'window_punched', 0.47),
  iron: surface('trim', 'metal_painted', 0.72, 0.19),
  roof: surface('roof', 'clay_fired', 0.86),
};
const C = palette({
  limestone: 'e2ccb0',
  bright: 'e4d5b7',
  bone: 'e2d4b5',
  shadow: '8d806a',
  base: 'b7a891',
  back: '92725f',
  plaster: 'bfaa8c',
  terrace: 'cbb28f',
  wallMosaic: 'cfcec1',
  pale: 'ddd6bd',
  sky: '83a4ad',
  lake: '5391a5',
  blue: '5175a4',
  sage: '8e9d70',
  turquoise: '83b6b4',
  mauve: 'aa8b9f',
  amber: 'c7a370',
  coral: 'c68c76',
  cream: 'ded4b5',
  hollow: '66675c',
  shutters: '689082',
  green: '597a6d',
  iron: 'd4cdb6',
  dark: '434f4b',
  glass: '56665f',
  jade: '5d9483',
  blueSlate: '679294',
  violet: '787287',
  indigo: '5b778e',
  bronze: '9ca17a',
  roof: 'a78c7a',
  rust: 'a37955',
  attic: 'b39a87',
});
const {
  axis: [U, V],
  outline,
  wells,
  street: [left, right, frontZ],
  streetGroundM,
} = JSON.parse(readFileSync(new URL('../batllo-plan.json', import.meta.url), 'utf8'));
const rotate = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapOut = (out) => ({
  addTriangle: (slot, ref, p, n, uv, c) =>
    out.addTriangle(slot, ref, p.map(rotate), rotate(n), uv, c),
  addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(rotate), rotate(n), uv, c),
  addConvexPolygon: (slot, ref, p, n, uv, c) =>
    out.addConvexPolygon(slot, ref, p.map(rotate), rotate(n), uv, c),
});
const width = right - left,
  center = (left + right) * 0.5;
const streetFloor = streetGroundM - 0.11,
  base = -0.61,
  garden = 5.22,
  // Mean plan depth of the shared edge between OSM building:parts 679019170 and 679019193.
  rearWall = -6.36,
  roofHeight = 24.08;
const front = [0, 0, 1],
  rear = [0, 0, -1];
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const fronts = [
  C.pale,
  C.sky,
  C.lake,
  C.blue,
  C.sage,
  C.turquoise,
  C.mauve,
  C.amber,
  C.coral,
  C.cream,
];
const fract = (i, j, k = 0) =>
  ((((i * 1791 + j * 137 + k * 313 + i * j * 139 + 181) % 1021) + 1021) % 1021) / 1021;
const along = (t) => mix(left, right, t);
const at = ([x, z], y) => [x, y, z];

function rim(out, slot, points, color, depth = 0.06, thickness = 0.072) {
  for (const [[x, y, z], [u, v, w]] of pairs(points)) {
    if (Math.hypot(u - x, v - y, w - z) < 0.005) continue;
    beam(out, slot, [x, y, z], [u, v, w], depth, thickness, color);
  }
}
function wall(out, slot, ring, y, h, color, visible = () => true, dir = 1) {
  const edges = pairs(closed(ring));
  for (const [[a, b], i] of edges.map((p, i) => [p, i])) {
    if (!visible(a, b, i)) continue;
    const { normal } = edge(a, b, dir);
    face(out, slot, [at(a, y), at(b, y), at(b, h), at(a, h)], normal, color);
  }
}
function shaped(out, slot, outer, holes, project, normal, color) {
  const loops = [outer, ...holes],
    points = loops.flat(),
    indices = earcut(
      points.flat(),
      holes.map((_, i) => loops.slice(0, i + 1).reduce((n, l) => n + l.length, 0)),
    );
  for (let i = 0; i < indices.length; i += 3)
    face(
      out,
      slot,
      indices.slice(i, i + 3).map((k) => project(...points[k])),
      normal,
      color,
    );
}
function clampWall(ring, pos, fore) {
  const result = [];
  const valid = ([, z]) => (fore ? z >= pos : z <= pos);
  for (const [a, b] of pairs(closed(ring))) {
    if (valid(a)) result.push(a);
    if (valid(a) !== valid(b)) result.push([mix(a[0], b[0], (pos - a[1]) / (b[1] - a[1])), pos]);
  }
  return result;
}
const forebody = clampWall(outline, rearWall, true),
  courtyard = clampWall(outline, rearWall, false);
const rearSide = forebody
  .filter(([, z]) => z === rearWall)
  .map(([x]) => x)
  .sort((a, b) => a - b);
function ellipse(x, y, rx, ry, n, rot = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n,
      c = Math.cos(a),
      s = Math.sin(a);
    return [
      x + rx * c * Math.cos(rot) - ry * s * Math.sin(rot),
      y + rx * c * Math.sin(rot) + ry * s * Math.cos(rot),
    ];
  });
}
function skinZ(x, y) {
  const u = (x - left) / width,
    v = (y - streetFloor) / (roofHeight - streetFloor);
  const wobble =
    0.15 * Math.sin(u * 4.4 * Math.PI + v * 3.5) + 0.08 * Math.cos(u * 10 * Math.PI - v * 5);
  return frontZ + wobble * Math.sin(Math.PI * u);
}
const frontPt = (x, y, d = 0) => [x, y, skinZ(x, y) + d];
function waveTone(i, j, u, v) {
  const l = 0.5 + 0.24 * Math.sin(u * 8 + v * 16) + 0.18 * Math.sin(u * 30 + v * 11);
  const c = fronts[(i * 7 + j * 3 + Math.floor(fract(i, j, 4) * 5)) % fronts.length];
  return lerp(C.wallMosaic, c, 0.15 + Math.max(0, l) * 0.61);
}
function wavyStucco(out, lod) {
  const X = [5, 8, 14, 27][lod],
    Y = [6, 14, 23, 46][lod];
  for (let i = 0; i < X; i++)
    for (let j = 0; j < Y; j++) {
      const x = along(i / X),
        b = along((i + 1) / X),
        y = mix(streetFloor, roofHeight, j / Y),
        h = mix(streetFloor, roofHeight, (j + 1) / Y);
      const color = y < 6.3 ? C.limestone : waveTone(i, j, i / X, j / Y);
      face(
        out,
        y < 6.3 ? 'stone' : 'mosaic',
        [frontPt(x, y), frontPt(b, y), frontPt(b, h), frontPt(x, h)],
        front,
        color,
      );
    }
  if (lod < 2) return;
  const columns = lod === 2 ? 20 : 57,
    rows = lod === 2 ? 17 : 63;
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const u = (i + 0.15 + fract(i, j, 7) * 0.7) / columns,
        v = (j + 0.15 + fract(i, j, 8) * 0.7) / rows;
      const x = along(u),
        y = mix(9.33, roofHeight - 0.46, v),
        r = (lod === 3 ? 0.07 : 0.092) + fract(j, i, 4) * 0.106;
      if (x - r < left + 0.055 || x + r > right - 0.055 || fract(i, j, 13) < 0.13) continue;
      const colour = lerp(
        waveTone(i, j, u, v),
        fronts[Math.floor(fract(i, j, 15) * fronts.length)],
        0.43 + fract(i, j, 14) * 0.32,
      );
      const q = [
        [-0.7, -0.31],
        [-0.08, -0.68],
        [0.72, -0.13],
        [0.36, 0.83],
        [-0.41, 0.58],
      ];
      const a = fract(i, j, 11) * Math.PI * 2,
        sv = Math.sin(a),
        cv = Math.cos(a);
      const pieces = q.map(([px, py]) =>
        frontPt(x + r * (px * cv - py * sv), y + r * (px * sv + py * cv), 0.031),
      );
      face(out, 'mosaic', pieces, front, colour);
    }
}
function body(out, lod) {
  wall(
    out,
    'plaster',
    forebody,
    base,
    roofHeight,
    C.plaster,
    (a, b) =>
      !(a[1] > frontZ - 0.01 && b[1] > frontZ - 0.01) && !(a[1] === rearWall && b[1] === rearWall),
  );
  wall(
    out,
    'plaster',
    courtyard,
    base,
    garden,
    C.plaster,
    (a, b) => !(a[1] === rearWall && b[1] === rearWall),
  );
  cap(out, 'roof', courtyard, garden, C.terrace);
  shaped(out, 'roof', forebody, wells, (x, z) => [x, roofHeight, z], up, C.roof);
  for (const [i, loop] of wells.entries()) {
    const floor = [7.18, 5.26][i];
    wall(out, 'tile', loop, floor, roofHeight, i ? C.sky : C.turquoise);
    cap(out, 'stone', loop, floor, C.base);
    if (lod > 1)
      for (const [a, b] of pairs(closed(loop))) {
        const E = edge(a, b);
        const stripes = lod === 3 ? 5 : 3;
        for (let j = 0; j < stripes; j++) {
          const h = mix(floor, roofHeight, (j + 1) / (stripes + 1));
          face(
            out,
            'mosaic',
            [
              E.p(0.05, h, 0.012),
              E.p(E.length - 0.05, h, 0.012),
              E.p(E.length - 0.05, h + 0.11, 0.012),
              E.p(0.05, h + 0.11, 0.012),
            ],
            E.normal,
            j % 2 ? C.lake : C.sky,
          );
        }
      }
  }
}
function pane(out, p, a, b, y, h, gridX, gridY, c, n = front) {
  const [u, v] = MATERIAL_REPEAT_METERS.window_punched;
  out.addQuad(
    'glass',
    'metric:uv',
    [p(a, y), p(b, y), p(b, h), p(a, h)],
    n,
    [
      [u * 0.28, v * 0.24],
      [u * (0.59 + 0.024 * gridX), v * 0.24],
      [u * (0.59 + 0.024 * gridX), v * (0.62 + 0.022 * gridY)],
      [u * 0.28, v * (0.62 + 0.022 * gridY)],
    ],
    c,
  );
}
function sculptedGlass(out, point, a, b, y, h, lod) {
  if (lod < 2) {
    pane(out, point, a, b, y, h, 2, 2, C.glass);
    return;
  }
  const width = b - a,
    c = (a + b) * 0.5,
    dy = h - y;
  const q = [
    [-0.37, 0],
    [-0.49, 0.15],
    [-0.5, 0.45],
    [-0.465, 0.73],
    [-0.34, 0.89],
    [-0.15, 0.99],
    [0.07, 1.03],
    [0.27, 0.99],
    [0.42, 0.895],
    [0.49, 0.71],
    [0.475, 0.46],
    [0.43, 0.18],
    [0.32, 0.045],
    [0.08, 0.008],
  ];
  const hole = q.map(([x, v]) => [c + x * width, y + v * dy]);
  const projected = (x, y) => point(x, y);
  shaped(out, 'iron', hole, [], projected, front, C.glass);
  const edge = (x, h) => [c + (x - c) * 1.065, y + (h - y) * 1.034 - 0.045];
  for (const [[l, m], [r, w]] of pairs(closed(hole))) {
    const p = projected(l, m),
      q = projected(r, w),
      Q = projected(...edge(r, w)),
      P = projected(...edge(l, m));
    P[2] += 0.019;
    Q[2] += 0.019;
    face(out, 'iron', [p, q, Q, P], front, C.shutters);
  }
  for (const k of [-0.23, 0.0, 0.23]) {
    const r = c + k * width,
      y0 = y + 0.12,
      top = h - 0.08 - Math.abs(k) * 0.37;
    rim(
      out,
      'iron',
      [projected(r, y0), projected(r + 0.02, mix(y0, top, 0.54)), projected(r, top)],
      C.green,
      0.063,
      0.045,
    );
  }
  const cross = Array.from({ length: lod === 3 ? 10 : 6 }, (_, i) => {
    const n = lod === 3 ? 9 : 5,
      t = i / n;
    return projected(mix(a + 0.12, b - 0.12, t), y + dy * 0.32 + 0.24 * Math.cos(t * 6.3));
  });
  rim(out, 'iron', cross, C.green, 0.06, 0.059);
}
function rectat(out, p, slot, a, b, y, h, d, c, n = front) {
  face(out, slot, [p(a, y, d), p(b, y, d), p(b, h, d), p(a, h, d)], n, c);
}
function boneColumn(out, x, z, y, h, r, lod, flair = 0) {
  const n = [4, 5, 7, 15][lod];
  const profile = [
    [0, 1.49],
    [0.073, 1.16],
    [0.14, 1.05],
    [0.3, 0.73],
    [0.49, 0.82],
    [0.62, 0.69],
    [0.78, 0.77],
    [0.85, 0.98],
    [0.91, 1.35],
    [1, 1.52],
  ];
  const rings =
    lod === 0
      ? profile.filter((_, i) => i === 0 || i === 7 || i === 9)
      : lod === 1
        ? profile.filter((_, i) => [0, 3, 6, 9].includes(i))
        : lod === 2
          ? profile.filter((_, i) => [0, 2, 4, 6, 8, 9].includes(i))
          : profile;
  loft(
    out,
    'stone',
    rings.map(([k, t]) =>
      radialRing(y + k * (h - y), r * t, r * t * 0.87, n).map(([a, b, c]) => [
        x + a + Math.sin(k * Math.PI) * r * flair,
        b,
        z + c + Math.sin(k * Math.PI) * r * 0.2,
      ]),
    ),
    C.limestone,
  );
}
function galleryTop(x, lower) {
  const u = (x - left) / width;
  const w = Math.sin(u * 3.52 * Math.PI - 0.32);
  return (lower ? 5.36 : 9.41) + w * (lower ? 0.28 : 0.48) + 0.3 * Math.sin(u * 9.6 * Math.PI);
}
function sculptedRail(out, slot, evalPoint, n, h, d, tone) {
  const top = Array.from({ length: n + 1 }, (_, i) => evalPoint(i / n));
  for (const [[x, y, z], [u, v, w]] of pairs(top)) {
    const a = [x, y - h, z],
      b = [u, v - h, w];
    face(out, slot, [a, b, [u, v, w], [x, y, z]], front, tone);
    face(
      out,
      slot,
      [
        [x, y, z],
        [u, v, w],
        [u, v, w - d],
        [x, y, z - d],
      ],
      up,
      tone,
    );
    if (d > 0.1) face(out, slot, [a, [x, y - h, z - d], [u, v - h, w - d], b], [0, -1, 0], tone);
  }
}
function gallery(out, lod) {
  const x0 = left + 0.38,
    x1 = right - 0.35,
    d = lod === 0 ? 0.43 : 1.03;
  const ledges = [
    { h: streetFloor + 0.07, w: 0.14, d: 0.21 },
    { h: 4.63, w: 0.23, d: 0.66 },
    { h: 5.29, w: 0.47, d },
    { h: 9.65, w: 0.315, d: 1.19 },
  ];
  for (const e of lod === 0 ? ledges.slice(1) : ledges) {
    const curve = (t) => {
      const x = mix(x0, x1, t),
        y = e.h + 0.22 * Math.sin(t * 3.7 * Math.PI) + 0.2 * Math.sin(t * 6.3 * Math.PI);
      return [x, y, frontZ + e.d + 0.15 * Math.sin(t * 5 * Math.PI)];
    };
    sculptedRail(out, 'stone', curve, [4, 8, 13, 25][lod], e.w, e.d, C.limestone);
  }
  const width = (x1 - x0) / 4;
  for (let i = 0; i < 4; i++) {
    const a = x0 + i * width + 0.3,
      b = x0 + (i + 1) * width - 0.31,
      x = (a + b) * 0.5;
    const y = streetFloor + 0.12,
      h = 4.51;
    const point = (x, y, d = 0) => [x, y, frontZ + 0.09 + d];
    const upper = (x, y) => [x, y, frontZ + d * 0.82 + 0.12 * Math.sin((x - left) * 0.72)];
    pane(out, point, a, b, y, h, 2, 2, C.dark);
    if (lod > 0)
      for (const X of [a, x, b])
        rim(
          out,
          'iron',
          [
            [X, y, frontZ + 0.13],
            [X, h, frontZ + 0.13],
          ],
          C.green,
          0.065,
          0.062,
        );
    const g0 = 5.24 + (i === 3 ? 0.28 : 0);
    const hy = galleryTop(x, false) - 0.28;
    sculptedGlass(out, upper, a, b, g0, hy, lod);
    if (lod > 0) {
      const stained = ellipse(x, hy - 0.26, (b - a) * 0.489, 0.58 + 0.045 * i, lod === 3 ? 18 : 10);
      face(
        out,
        'mosaic',
        stained.map(([s, y]) => [s, y, upper(s, y)[2] + 0.041]),
        front,
        C.lake,
      );
      const row = lod === 3 ? 8 : lod === 2 ? 5 : 3;
      for (let j = 0; j < row; j++) {
        const xx = mix(a + 0.15, b - 0.15, (j + 0.5) / row),
          r = 0.1 + fract(i, j, 44) * 0.11;
        const yy = hy - 0.34 + 0.18 * Math.sin(j * 2.72);
        face(
          out,
          'mosaic',
          ellipse(xx, yy, r, r * 0.87, lod === 3 ? 9 : 6).map(([s, y]) => [
            s,
            y,
            upper(s, y)[2] + 0.052,
          ]),
          front,
          fronts[(i * 5 + j * 3) % fronts.length],
        );
      }
    }
    if (lod > 1) {
      const ribs = lod === 3 ? 3 : 1;
      for (let j = 0; j < ribs; j++) {
        const X = mix(a, b, (j + 0.5) / ribs),
          z = upper(X, 0)[2] + 0.05;
        boneColumn(out, X, z, g0, hy + 0.48, 0.063, lod, 0.44);
      }
    }
  }
  const cols = lod === 0 ? 3 : lod === 1 ? 5 : lod === 2 ? 7 : 10;
  for (let i = 0; i < cols; i++) {
    const t = i / (cols - 1),
      x = mix(x0, x1, t),
      z = frontZ + 0.15 + 0.095 * Math.sin(t * 13);
    boneColumn(out, x, z, streetFloor, 4.7, 0.132, lod, ((i % 3) - 1) * 0.53);
    if (lod > 0)
      boneColumn(
        out,
        x,
        frontZ + d + 0.13 * Math.sin(t * 9),
        5.14,
        galleryTop(x, false) + 0.19,
        0.166,
        lod,
        ((i % 3) - 1) * 0.74,
      );
  }
}
function balconyMask(out, x, y, width, lod, variation = 0) {
  const t = frontZ + 0.17,
    top = 0.97 + variation * 0.08,
    depth = 0.96 + variation * 0.06;
  const point = (a, h, d = 0) => {
    const c = (a - x) / (width * 0.58);
    return [a, h, t + (1 - c * c) * depth + 0.17 + d];
  };
  const edge2 = [
    [-0.6, 0.45],
    [-0.55, 0.72],
    [-0.4, 0.88],
    [-0.15, top],
    [0.06, top - 0.08],
    [0.34, top - 0.04],
    [0.53, 0.76],
    [0.61, 0.57],
    [0.55, 0.3],
    [0.34, 0.2],
    [0.1, 0.18],
    [0, 0.112],
    [-0.17, 0.17],
    [-0.38, 0.17],
    [-0.55, 0.31],
  ];
  const rim2 = (lod < 2 ? edge2.filter((_, i) => i % 2 === 0) : edge2).map(([u, v]) => [
    x + u * width,
    y + v,
  ]);
  const eye = [-0.287, 0.287].map((e, i) =>
    ellipse(
      x + e * width,
      y + 0.542,
      width * 0.2,
      0.185,
      lod > 2 ? 13 : lod > 1 ? 9 : 6,
      (i ? 1 : -1) * 0.08,
    ),
  );
  shaped(out, 'iron', rim2, lod === 0 ? [] : eye, point, front, C.iron);
  if (lod > 1) {
    const thin = 0.055;
    shaped(out, 'iron', rim2, eye, (u, v) => point(u, v, -thin), rear, C.iron);
    for (const loop of [rim2, ...eye])
      for (const [[a, b], [c, d]] of pairs(closed(loop))) {
        const [x, y, z] = point(a, b),
          [u, v, w] = point(c, d);
        face(
          out,
          'iron',
          [
            [x, y, z],
            [u, v, w],
            [u, v, w - thin],
            [x, y, z - thin],
          ],
          up,
          C.bright,
        );
      }
  }
  if (lod > 1) {
    const count = lod === 2 ? 3 : 6;
    for (const e of [-0.287, 0.287])
      for (let i = 0; i < count; i++) {
        const ru = mix(-0.147, 0.147, (i + 0.5) / count) * width,
          a = x + e * width + ru,
          h = Math.sqrt(Math.max(0, 1 - (ru / (width * 0.203)) * (ru / (width * 0.203)))) * 0.164;
        rim(
          out,
          'iron',
          [point(a, y + 0.542 - h), point(a + 0.023, y + 0.554, 0.04), point(a, y + 0.542 + h)],
          C.iron,
          0.038,
          0.04,
        );
      }
  }
  if (lod === 0) return;
  const p = point(x, y, 0);
  const loops =
    lod === 1
      ? [
          [y - 0.4, 0.13],
          [y, 0.37],
        ]
      : [
          [y - 0.5, 0.12],
          [y - 0.37, 0.27],
          [y - 0.19, 0.46],
          [y + 0.16, 0.56],
        ];
  loft(
    out,
    'stone',
    loops.map(([h, r]) => {
      return radialRing(
        h,
        r * width,
        r * 1.15,
        lod === 0 ? 5 : lod === 1 ? 8 : lod === 2 ? 11 : 19,
      ).map(([a, b, c]) => [x + a, b, (frontZ + p[2]) * 0.5 + c]);
    }),
    C.limestone,
  );
}
function windows(out, lod) {
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 3; i++) {
      const x = along([0.167, 0.515, 0.856][i]),
        y = 10.73 + row * 3.23 + (i === 1 ? 0.04 : i === 2 ? 0.11 : 0),
        w = i === 0 ? 2.05 : 2.21;
      if (row === 3 && i === 0) continue;
      const h = y + (row === 0 ? 2.35 : 2.2),
        style = (a, b, d = 0) => [a, b, skinZ(a, b) + 0.082 + d];
      rectat(
        out,
        style,
        'stone',
        x - w * 0.56,
        x + w * 0.56,
        y - 0.035,
        h + 0.115,
        -0.008,
        C.limestone,
      );
      pane(out, style, x - w * 0.46, x + w * 0.46, y + 0.11, h - 0.075, 2.1, 3.2, C.green);
      const d = 0.041;
      if (lod > 0) {
        for (const s of [-1, 1]) {
          const a = x + s * w * 0.52,
            b = x + s * w * 0.327;
          const x0 = Math.min(a, b),
            x1 = Math.max(a, b);
          rectat(out, style, 'iron', x0, x1, y + 0.06, h - 0.02, d, C.shutters);
          if (lod > 1)
            for (let j = 0; j < (lod === 3 ? 13 : 6); j++) {
              const w = mix(y + 0.15, h - 0.11, (j + 0.5) / (lod === 3 ? 13 : 6));
              rectat(
                out,
                style,
                'iron',
                x0 + 0.025,
                x1 - 0.025,
                w,
                w + 0.034,
                d + 0.019,
                j % 2 ? C.green : C.dark,
              );
            }
        }
        rectat(out, style, 'iron', x - 0.049, x + 0.049, y + 0.086, h - 0.028, d, C.green);
      }
      const variation = i * 0.15 - row * 0.09;
      balconyMask(out, x, y - 0.26, w * 0.94, lod, variation);
    }
  const x = along(0.135),
    y = 23.06;
  if (lod > 0) {
    const g = ellipse(x, y + 0.48, 0.51, 0.89, lod === 3 ? 21 : 12);
    const z = (a, h) => frontPt(a, h, 0.086);
    shaped(out, 'stone', g, [], z, front, C.shadow);
    balconyMask(out, x, y - 0.42, 1.14, lod, -0.85);
  }
}

function roofRidge(x) {
  const u = (x - left) / width;
  return (
    roofHeight +
    1.28 +
    3.28 * Math.exp(-Math.pow((u - 0.53) * 4.65, 2)) +
    1.11 * Math.exp(-Math.pow((u - 0.88) * 8.8, 2)) +
    0.16 * Math.sin(u * 14)
  );
}
function roofPoint(x, t, slope, d = 0) {
  const rib = roofRidge(x),
    f = (x - left) / width;
  const ridgeZ = frontZ - 2.7 + 0.345 * Math.sin(f * 7.21);
  const span = slope === 1 ? 2.82 : 3.42;
  const dz = span * t * (slope === 1 ? 1 : -1);
  const edge = roofHeight - 0.07 + 0.22 * Math.cos(f * 24.3);
  const y = mix(rib, edge, t * (1.58 - 0.58 * t));
  const z = ridgeZ + dz;
  return [x, y + d, z];
}
function dragonRoof(out, lod) {
  const a = left + 1.19,
    b = right - 0.1,
    columns = [7, 11, 21, 37][lod],
    rows = [2, 5, 9, 18][lod];
  const colors = [C.lake, C.jade, C.blueSlate, C.turquoise, C.violet, C.indigo, C.bronze, C.coral];
  for (const slope of [-1, 1])
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const l = mix(a, b, i / columns),
          r = mix(a, b, (i + 1) / columns),
          p = j / rows,
          q = (j + 1) / rows;
        const color = lerp(
          colors[Math.floor(fract(i, j, slope + 5) * colors.length)],
          C.indigo,
          0.36,
        );
        const matrix = [
          roofPoint(l, p, slope),
          roofPoint(r, p, slope),
          roofPoint(r, q, slope),
          roofPoint(l, q, slope),
        ];
        face(out, 'tile', matrix, up, color);
        if (lod > 1) {
          const k = (j % 2) * 0.42,
            L = Math.max(a, mix(l, r, -k + 0.035)),
            R = Math.min(b, mix(l, r, 1 - k - 0.06));
          if (R - L < 0.08) continue;
          const t = 0.65 * p + 0.35 * q,
            tq = Math.min(1, q + 0.014),
            h = lod === 3 ? 0.079 : 0.066;
          const tiles = [
            roofPoint(L, t, slope, h * 0.26),
            roofPoint(R, t, slope, h * 0.28),
            roofPoint(R, tq, slope, h * 0.23),
            roofPoint((L + R) * 0.5, tq + 0.006, slope, h),
            roofPoint(L, tq, slope, h * 0.22),
          ];
          face(out, 'tile', tiles, up, lerp(color, colors[(i + j * 5) % colors.length], 0.22));
        }
      }
  for (let i = 0; i < columns; i++) {
    const x = mix(a, b, i / columns),
      w = mix(a, b, (i + 1) / columns);
    const L = roofPoint(x, 1, 1),
      R = roofPoint(w, 1, 1);
    const leftWall = frontPt(x, roofHeight - 0.27, 0.04),
      rightWall = frontPt(w, roofHeight - 0.27, 0.04);
    face(out, 'tile', [leftWall, rightWall, R, L], front, C.blueSlate);
  }
  for (const x of [a, b])
    for (let j = 0; j < rows; j++) {
      const p = j / rows,
        q = (j + 1) / rows;
      const o = roofPoint(x, p, 1),
        e = roofPoint(x, q, 1),
        m = roofPoint(x, q, -1),
        n = roofPoint(x, p, -1);
      const sign = x === a ? -1 : 1,
        normal = [sign, 0, 0];
      if (j) face(out, 'plaster', [o, e, m, n], normal, C.attic);
      else face(out, 'plaster', [o, e, m], normal, C.attic);
    }
  const ridgeBeads = [6, 11, 18, 31][lod];
  for (let i = 0; i < ridgeBeads; i++) {
    const x = mix(a, b, (i + 0.5) / ridgeBeads),
      [r, y, z] = roofPoint(x, 0, 1, 0.07);
    if (lod < 2)
      face(
        out,
        'tile',
        [
          [x - 0.16, y - 0.08, z - 0.09],
          [x + 0.16, y - 0.08, z - 0.09],
          [x, y + 0.16, z - 0.09],
        ],
        rear,
        colors[i % 6],
      );
    else
      sphere(
        out,
        'tile',
        [r, y, z],
        [0.335, 0.22, 0.299],
        colors[(i + 2) % 7],
        lod === 2 ? 5 : 9,
        lod === 2 ? 3 : 6,
      );
  }
}
function turret(out, lod) {
  const x = left + 1.2,
    z = frontZ - 1.78;
  const y = roofHeight,
    bands = [
      [y - 0.62, 1.003],
      [y + 0.35, 0.93],
      [y + 1.24, 0.83],
      [y + 1.9, 1],
      [y + 2.28, 1.15],
      [y + 2.52, 1.05],
      [y + 2.85, 0.73],
      [y + 3.28, 0.42],
      [y + 3.64, 0.27],
      [y + 4.1, 0.19],
      [y + 4.26, 0.16],
    ];
  const sections =
    lod === 0
      ? bands.filter((_, i) => [0, 3, 5, 10].includes(i))
      : lod === 1
        ? bands.filter((_, i) => i % 2 === 0)
        : bands;
  const n = [4, 6, 10, 20][lod];
  const stone = sections.map(([h, r], j) =>
    radialRing(h, r, r, n).map(([a, b, c], k) => {
      const t = (k / n) * 2 * Math.PI;
      const scallop = 1 + 0.12 * Math.cos(t * 4 + (h - y) * 0.44);
      return [x + a * scallop - 0.045 * (h - y), b, z + c * scallop];
    }),
  );
  loft(out, 'stone', stone, C.bone);
  if (lod > 0) {
    const start = stone[1],
      end = stone[Math.min(4, stone.length - 1)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const lift = ([a, b, c]) => [x + (a - x) * 1.01, b, z + (c - z) * 1.01];
      face(
        out,
        'mosaic',
        [lift(start[i]), lift(start[j]), lift(end[j]), lift(end[i])],
        [start[i][0] - x, 0, start[i][2] - z],
        fronts[(i * 5 + 1) % fronts.length],
      );
    }
  }
  const cx = x - 0.17,
    cy = y + 4.32;
  const c = [cx, cy, z];
  if (lod > 0)
    sphere(
      out,
      'stone',
      [cx, cy + 0.33, z],
      [0.21, 0.37, 0.22],
      C.bone,
      lod === 1 ? 5 : 9,
      lod === 1 ? 3 : 5,
    );
  for (const [i, dir] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ].entries()) {
    const d = [dir[0] * U[0] + dir[1] * U[1], dir[0] * V[0] + dir[1] * V[1]];
    const t = [cx + d[0] * 0.48, cy + 0.575, z + d[1] * 0.48];
    beam(out, 'stone', c, t, 0.25, 0.24, C.bright);
    if (lod > 0)
      sphere(out, 'stone', t, [0.19, 0.28, 0.186], C.bone, lod === 1 ? 5 : 8, lod === 1 ? 3 : 5);
    if (lod > 2)
      for (const s of [-1, 1]) {
        const p = [t[0] + d[1] * s * 0.138, t[1] - 0.08, t[2] - d[0] * s * 0.138];
        sphere(out, 'stone', p, [0.109, 0.14, 0.109], i % 2 ? C.bright : C.bone, 6, 4);
      }
  }
}
function chimney(out, x, z, y, lod, seed) {
  const n = [5, 6, 9, 13][lod],
    H = 1.37 + (seed % 3) * 0.17;
  const r = 0.28 + (seed % 4) * 0.027;
  const bands = [
    [y, r * 0.85],
    [y + 0.24, r],
    [y + 0.43, r * 0.89],
    [y + H, r * 0.68],
    [y + H + 0.12, r * 1.03],
    [y + H + 0.28, r * 0.66],
    [y + H + 0.42, r * 0.17],
  ];
  for (let j = 0; j < bands.length - 1; j++) {
    const rings = bands
      .slice(j, j + 2)
      .map(([h, R], k) =>
        radialRing(h, R, R, n).map(([a, b, c]) => [a + x + (j + k) * 0.009, b, c + z]),
      );
    loft(
      out,
      j === 3 || j === 4 ? 'stone' : 'mosaic',
      rings,
      fronts[(seed + j * 3) % fronts.length],
      { cap: false },
    );
  }
  if (lod === 3)
    sphere(out, 'stone', [x + 0.054, y + H + 0.42, z], [0.11, 0.11, 0.11], C.bone, 6, 4);
}
function rooftop(out, lod) {
  dragonRoof(out, lod);
  turret(out, lod);
  const sets =
    lod === 0
      ? []
      : lod === 1
        ? [
            [-8.9, 14],
            [-7.6, -4.6],
          ]
        : lod === 2
          ? [
              [-8.9, 14],
              [-10, 4],
              [-7.6, -4.6],
            ]
          : [
              [-8.9, 14],
              [-10, 4],
              [1, 3.2],
              [-7.6, -4.6],
            ];
  for (const [k, [x, z]] of sets.entries()) {
    for (let j = 0; j < (lod === 1 ? 3 : 4); j++)
      chimney(out, x + j * 0.66, z + 0.11 * Math.sin(j), roofHeight - 0.015, lod, k * 4 + j);
  }
  if (lod > 0)
    for (const [i, loop] of wells.entries()) {
      const rib = 23.93;
      for (const [a, b] of pairs(closed(loop))) {
        const F = edge(a, b);
        const pt = (x, h, d = 0) => F.p(x, h, d);
        rectat(
          out,
          pt,
          'tile',
          0,
          F.length,
          rib,
          rib + 0.27,
          0.09,
          i ? C.turquoise : C.blueSlate,
          F.normal,
        );
        if (lod > 1)
          rim(
            out,
            'iron',
            [pt(0, rib + 0.25, 0.09), pt(F.length, rib + 0.25, 0.09)],
            C.roof,
            0.067,
            0.072,
          );
      }
    }
}
function restoredRear(out, lod) {
  const [a, b] = rearSide,
    W = b - a;
  const p = (x, y, d = 0) => [x, y, rearWall - d];
  rectat(out, p, 'plaster', a, b, base, roofHeight, 0, C.back, rear);
  const jamb = 0.42,
    count = lod === 3 ? 16 : lod === 2 ? 12 : 7;
  const crest = (x) => {
    const t = (x - a) / W;
    return (
      roofHeight +
      0.35 +
      1.21 * Math.sin(Math.PI * t) * Math.sin(Math.PI * t) +
      0.31 * Math.cos(t * 8 * Math.PI + 0.45)
    );
  };
  for (const s of [a + jamb * 0.57, b - jamb * 0.57]) {
    rectat(
      out,
      p,
      'mosaic',
      s - jamb * 0.42,
      s + jamb * 0.42,
      garden,
      roofHeight + 0.21,
      0.035,
      C.pale,
      rear,
    );
    if (lod > 1)
      for (let i = 0; i < 14; i++) {
        const h = mix(garden + 0.49, roofHeight - 0.12, (i + 0.5) / 14);
        face(
          out,
          'mosaic',
          ellipse(s, h, 0.153, 0.158, lod === 3 ? 9 : 6).map(([x, y]) => p(x, y, 0.051)),
          rear,
          fronts[i % fronts.length],
        );
      }
  }
  for (let i = 0; i < count; i++) {
    const l = mix(a, b, i / count),
      r = mix(a, b, (i + 1) / count);
    face(
      out,
      'mosaic',
      [
        p(l, roofHeight - 0.46, 0.039),
        p(r, roofHeight - 0.46, 0.039),
        p(r, crest(r), 0.043),
        p(l, crest(l), 0.043),
      ],
      rear,
      lerp(C.pale, fronts[(i * 5 + 2) % fronts.length], 0.59),
    );
  }
  if (lod > 1) {
    const x = (a + b) / 2,
      y = roofHeight + 0.28;
    const loop = ellipse(x, y, 0.81, 0.49, lod === 3 ? 17 : 10);
    shaped(out, 'iron', loop, [], (x, y) => p(x, y, 0.051), rear, C.dark);
    const c = ellipse(x, y, 0.89, 0.571, lod === 3 ? 17 : 10);
    for (const [p1, p2] of pairs(closed(c)))
      rim(out, 'stone', [p(...p1, 0.064), p(...p2, 0.064)], C.bright, 0.056, 0.048);
  }
  for (let floor = 0; floor < 5; floor++) {
    const y = garden + floor * 3.52,
      w = b - a - 1.05;
    for (let j = 0; j < 8; j++) {
      const x = mix(a + 0.8, b - 0.8, (j + 0.5) / 8);
      if (lod === 0 && j % 3 !== 1) continue;
      const W = w / 8;
      rectat(out, p, 'stone', x - W * 0.46, x + W * 0.46, y + 0.24, y + 2.95, 0.04, C.shadow, rear);
      pane(
        out,
        (x, y) => p(x, y, 0.059),
        x - W * 0.36,
        x + W * 0.36,
        y + 0.37,
        y + 2.78,
        1.2,
        2.3,
        C.glass,
        rear,
      );
      if (lod > 1)
        for (const d of [-0.28, 0.31])
          rectat(
            out,
            p,
            'iron',
            x + W * d - 0.041,
            x + W * d + 0.04,
            y + 0.37,
            y + 2.78,
            0.081,
            C.green,
            rear,
          );
    }
    if (floor === 0) continue;
    const f = (row) =>
      p(
        mix(a + 0.41, b - 0.41, row),
        y + 0.12 + 0.12 * Math.sin(Math.PI * row * 6),
        0.96 + 0.16 * Math.sin(row * Math.PI * 6),
      );
    const railSegments = lod === 0 ? 6 : lod === 1 ? 13 : lod === 2 ? 18 : 27;
    const bases = Array.from({ length: railSegments + 1 }, (_, j) => f(j / railSegments));
    for (const [[x, h, z], [u, k, v]] of pairs(bases)) {
      face(
        out,
        'mosaic',
        [
          [x, h, z],
          [u, k, v],
          [u, k - 0.34, v],
          [x, h - 0.34, z],
        ],
        rear,
        C.cream,
      );
      face(
        out,
        'stone',
        [
          [x, h, z],
          [u, k, v],
          [u, k, rearWall],
          [x, h, rearWall],
        ],
        up,
        C.limestone,
      );
    }
    const arches = lod === 0 ? 2 : lod === 1 ? 7 : 10;
    for (let j = 0; j < arches; j++) {
      const [x, h, z] = f((j + 0.5) / arches),
        d = (w / arches) * 0.43;
      const ps = [
        [x - d, h, z],
        [x - d, h + 0.55, z],
        [x - d * 0.43, h + 0.91, z],
        [x, h + 1.02, z],
        [x + d * 0.43, h + 0.9, z],
        [x + d, h + 0.55, z],
        [x + d, h, z],
      ];
      if (lod < 2) face(out, 'iron', ps, rear, C.iron);
      else {
        if (lod === 3) rim(out, 'iron', ps, C.iron, 0.035, 0.039);
        else
          for (const [a, b] of pairs(ps)) {
            const u = b[0] - a[0],
              v = b[1] - a[1],
              r = 0.041 / Math.hypot(u, v);
            const offset = (p) => [p[0] + v * r, p[1] - u * r, p[2]];
            face(out, 'iron', [a, b, offset(b), offset(a)], rear, C.iron);
          }
        const fill = lod === 3 ? 6 : 3;
        for (let q = 0; q < fill; q++) {
          const t = mix(-0.88, 0.89, (q + 0.5) / fill),
            v = x + t * d;
          const top = h + 0.881 - Math.abs(t) * 0.24;
          if (lod === 3)
            rim(
              out,
              'iron',
              [
                [v, h + 0.045, z + 0.018],
                [v, top, z + 0.018],
              ],
              C.iron,
              0.014,
              0.028,
            );
          else
            face(
              out,
              'iron',
              [
                [v, h + 0.045, z],
                [v + 0.027, h + 0.045, z],
                [v + 0.023, top, z],
                [v, top, z],
              ],
              rear,
              C.iron,
            );
        }
        if (lod === 3)
          for (let j = 0; j < 5; j++) {
            const y = h + 0.12 + j * 0.136;
            rim(
              out,
              'iron',
              [
                [x - d, y, z + 0.012],
                [x + d, y, z + 0.012],
              ],
              C.iron,
              0.008,
              0.021,
            );
          }
      }
    }
  }
}
function rearTerrace(out, lod) {
  const minZ = Math.min(...courtyard.map(([, z]) => z));
  const E = edge([outline[35][0], outline[35][1]], [outline[34][0], outline[34][1]]);
  const length = E.length,
    n = lod < 2 ? 6 : 20,
    interior = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const h = (t) =>
      garden + 2.75 + 0.22 * Math.sin(t * 4.4 * Math.PI) - 0.39 * Math.sin(t * 2.3 * Math.PI);
    const [c, d] = [h(a), h(b)];
    const l = a * length,
      r = b * length;
    const q = (x, y, z = 0) => E.p(x, y, z);
    face(out, 'plaster', [q(l, garden), q(r, garden), q(r, d), q(l, c)], interior, C.plaster);
    face(out, 'plaster', [q(l, garden), q(r, garden), q(r, d), q(l, c)], rear, C.plaster);
    face(
      out,
      'mosaic',
      [
        q(l, c - 0.06, -0.025),
        q(r, d - 0.06, -0.025),
        q(r, d + 0.055, -0.031),
        q(l, c + 0.055, -0.031),
      ],
      interior,
      C.pale,
    );
  }
  if (lod > 0) {
    const x = length * 0.51,
      z = 0.04;
    const points = ellipse(x, garden + 1.08, 1.02, 1.08, lod === 3 ? 24 : 10);
    face(
      out,
      'mosaic',
      points.map(([x, y]) => E.p(x, y, z)),
      interior,
      C.amber,
    );
    if (lod > 1)
      for (let i = 0; i < (lod === 3 ? 35 : 11); i++) {
        const a = fract(i, 4) * 6.28319,
          r = Math.sqrt(fract(i, 3)) * 0.94;
        const u = x + Math.cos(a) * r,
          v = garden + 1.12 + Math.sin(a) * r;
        const d = 0.12 + fract(i, 2) * 0.053;
        sphere(
          out,
          'tile',
          E.p(u, v, 0.12),
          [d, d, 0.068],
          fronts[(i * 5) % fronts.length],
          lod === 3 ? 8 : 6,
          lod === 3 ? 5 : 3,
        );
      }
  }
  if (lod > 1) {
    const r = [
      [-6.0, garden + 0.037, minZ + 0.34],
      [-3.89, garden + 0.037, minZ + 0.34],
      [-3.89, garden + 0.037, rearWall - 0.19],
      [-6, garden + 0.037, rearWall - 0.19],
    ];
    face(out, 'mosaic', r, up, C.cream);
  }
}
function build(out, lod) {
  const target = mapOut(out);
  body(target, lod);
  wavyStucco(target, lod);
  gallery(target, lod);
  windows(target, lod);
  restoredRear(target, lod);
  rearTerrace(target, lod);
  rooftop(target, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
