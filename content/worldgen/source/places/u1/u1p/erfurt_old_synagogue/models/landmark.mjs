import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const { outline, profile } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const { wallEaves, ridgeZ, ridgeHeight, baseElevation, mainPortalGrade } = profile;
const colors = palette({
  lime: 'd8cfb7',
  limeShade: 'c9c2af',
  rubble: 'a69c8a',
  roughBase: '9b9079',
  rockLight: 'c0b09a',
  rockGray: '969184',
  rockWarm: 'b6a587',
  rockDark: '777467',
  joints: 'a7a393',
  trim: 'b09c7b',
  trimLight: 'caad80',
  redRepair: 'a46f57',
  roof: '886553',
  roofLight: 'a67963',
  roofDark: '795f52',
  fascia: '5b5952',
  boards: '787d7b',
  boardLight: '858986',
  boardDark: '686d6b',
  door: '555e59',
  doorEdge: '47514e',
  dark: '2d302d',
  historicGlass: '343c3d',
  recentGlass: '9aa8a7',
  mullion: '636b62',
  slab: 'a49e91',
  hinge: '393d39',
  inside: '837762',
});
export const surfaces = {
  wall: surface('wall', 'plaster_lime'),
  foundation: surface('foundation', 'stone_sandstone_raw'),
  trim: surface('trim', 'stone_sandstone'),
  siding: surface('wall', 'wood_vertical'),
  roof: surface('roof', 'tile_flat'),
  door: surface('door', 'wood_vertical'),
  accent: surface('trim', 'brick'),
  metal: surface('trim', 'metal_painted', 0.75, 0.08),
};
const mappedSign = areaSign(outline);
const wall = (i) => edge(outline[i], outline[(i + 1) % outline.length], mappedSign);
const west = 0,
  front = 1,
  eastFirst = 4,
  eastSecond = 5,
  south = 7;
const rect = (x, y, w, h) => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
];
function lancet(x, y, w, h, n, dome = 0.37) {
  const hw = w / 2,
    spring = y + h * (1 - dome);
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      u = Math.abs(2 * t - 1);
    const rise = Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.22 * u);
    return [x + (1 - 2 * t) * hw, spring + h * dome * rise];
  });
  return [[x - hw, y], [x + hw, y], ...curve];
}
const circle = (x, y, r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = i * ((2 * Math.PI) / n);
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
const pane = (x, y, w, h, kind = 'rect', look = 'recent') => ({ x, y, w, h, kind, look });
const windows = {
  [west]: [
    pane(8.85, 8.38, 1.56, 1.56, 'rose', 'old'),
    pane(6.81, 7.6, 0.57, 1.27, 'point', 'old'),
    pane(10.66, 7.54, 0.59, 1.33, 'point', 'old'),
    pane(3.16, 4.34, 0.66, 1.73, 'point', 'blocked'),
    pane(7.3, 4.31, 0.69, 1.88, 'point', 'old'),
    pane(11.54, 4.15, 0.69, 1.73, 'point', 'old'),
    pane(15.65, 4.44, 1.08, 0.68, 'rect', 'blocked'),
    pane(15.29, 0.58, 0.89, 1.71, 'head', 'bars'),
    pane(4.45, 0.83, 0.53, 0.78, 'rect', 'bars'),
    pane(8.7, 0.84, 0.43, 0.79, 'rect', 'blocked'),
  ],
  [front]: [
    pane(2.3, mainPortalGrade, 2.91, 3.4, 'point', 'door'),
    pane(6.65, 0.13, 1.61, 2.3, 'point', 'filled'),
    pane(2.06, 4.46, 0.9, 2.2, 'point', 'repair'),
    pane(4.48, 4.35, 0.99, 2.25, 'point', 'repair'),
    pane(6.69, 4.21, 1.1, 2.56, 'point', 'brickFrame'),
    pane(3.89, 2.71, 0.57, 0.78, 'rect', 'recent'),
    pane(6.65, 2.55, 0.88, 1.01, 'head', 'vent'),
    pane(2.45, 8.04, 0.57, 0.93, 'rect', 'recent'),
    pane(6.67, 7.99, 0.4, 0.87, 'rect', 'recent'),
  ],
  [eastFirst]: [
    pane(3.38, 7.03, 0.93, 1.12, 'head', 'bars'),
    pane(4.93, 8.8, 0.48, 0.56, 'head', 'blocked'),
  ],
  [eastSecond]: [
    pane(1.55, 6.7, 1.04, 1.3, 'head', 'bars'),
    pane(5.71, 7.1, 0.64, 0.92, 'rect', 'blocked'),
  ],
  [south]: [],
};

function inPlane(out, slot, w, points, color, offset = 0) {
  face(
    out,
    slot,
    points.map(([x, y]) => w.p(x, y, offset)),
    w.normal,
    color,
  );
}
function triangulate(out, slot, w, polygon, holes, color, offset = 0) {
  const flat = polygon.concat(...holes),
    indices = [];
  let start = polygon.length;
  for (const hole of holes) {
    indices.push(start);
    start += hole.length;
  }
  const mesh = earcut(flat.flat(), indices);
  for (let i = 0; i < mesh.length; i += 3) {
    inPlane(
      out,
      slot,
      w,
      mesh.slice(i, i + 3).map((n) => flat[n]),
      color,
      offset,
    );
  }
}
function aperture(p, lod) {
  if (p.kind === 'rose') return circle(p.x, p.y, p.w / 2, [10, 16, 22, 32][lod]);
  if (p.kind === 'point' || p.kind === 'head') {
    return lancet(p.x, p.y, p.w, p.h, [4, 8, 12, 16][lod], p.kind === 'head' ? 0.16 : 0.38);
  }
  return rect(p.x, p.y, p.w, p.h);
}
function opening(out, w, p, poly, lod) {
  const closed = p.look === 'filled' || p.look === 'blocked';
  const depth = p.look === 'door' ? -0.132 : closed ? -0.062 : -0.18;
  const trimColor = p.look === 'brickFrame' || p.look === 'vent' ? colors.redRepair : colors.trim;
  const fillSlot = p.look === 'door' ? 'door' : closed ? 'foundation' : 'metal';
  const fillColor =
    p.look === 'door'
      ? colors.door
      : closed
        ? colors.rubble
        : p.look === 'recent' || p.look === 'repair' || p.look === 'brickFrame'
          ? colors.recentGlass
          : colors.historicGlass;
  triangulate(out, fillSlot, w, poly, [], fillColor, depth);
  const center = [p.x, p.y + (p.kind === 'rose' ? 0 : p.h / 2)];
  const trimWidth = p.look === 'door' ? 0.24 : p.kind === 'rose' ? 0.17 : 0.11;
  const border = poly.map(([x, y]) => [
    x + ((x - center[0]) * trimWidth) / (p.w / 2),
    y + ((y - center[1]) * trimWidth) / (p.h / 2),
  ]);
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length;
    const [a, b] = [poly[i], poly[j]];
    if (p.look === 'door' && i === 0) continue;
    inPlane(
      out,
      'trim',
      w,
      [a, b, border[j], border[i]],
      i % 4 === 2 && lod > 1 ? colors.trimLight : trimColor,
      0.018,
    );
    const midpoint = w.p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const inward = w.p(...center).map((n, k) => n - midpoint[k]);
    face(
      out,
      'trim',
      [w.p(...a, 0.018), w.p(...b, 0.018), w.p(...b, depth), w.p(...a, depth)],
      inward,
      colors.inside,
    );
  }
  if (p.kind === 'rose') {
    const lobes = 6,
      scale = p.w / 2;
    const frameDetail = lod === 0 ? 5 : lod === 1 ? 8 : 12;
    inPlane(out, 'trim', w, circle(p.x, p.y, scale * 0.71, frameDetail), colors.trim, 0.033);
    for (let i = 0; i < lobes; i++) {
      const a = (i * 2 * Math.PI) / lobes;
      inPlane(
        out,
        'metal',
        w,
        circle(
          p.x + Math.cos(a) * scale * 0.4,
          p.y + Math.sin(a) * scale * 0.4,
          scale * 0.222,
          frameDetail,
        ),
        colors.dark,
        0.036,
      );
    }
    inPlane(out, 'metal', w, circle(p.x, p.y, scale * 0.14, frameDetail), colors.dark, 0.038);
    return;
  }
  if (lod === 0 || closed) return;
  if (p.look === 'door') {
    if (lod > 1) {
      panel(
        out,
        'door',
        w,
        p.x - 0.43,
        p.x + 0.43,
        p.y + 0.035,
        p.y + 2.05,
        depth + 0.03,
        colors.door,
      );
      panel(
        out,
        'metal',
        w,
        p.x + 0.32,
        p.x + 0.38,
        p.y + 1.02,
        p.y + 1.18,
        depth + 0.045,
        colors.hinge,
      );
    }
    return;
  }
  if (p.look === 'bars' || p.look === 'old') {
    for (const q of [-0.28, 0, 0.28]) {
      const qx = p.x + p.w * q;
      panel(
        out,
        'metal',
        w,
        qx - 0.018,
        qx + 0.018,
        p.y + 0.05,
        p.y + p.h * (p.kind === 'point' ? 0.59 : 0.79),
        depth + 0.04,
        colors.doorEdge,
      );
    }
    if (lod > 1)
      for (const q of [0.26, 0.51]) {
        const qy = p.y + p.h * q;
        panel(
          out,
          'metal',
          w,
          p.x - p.w * 0.45,
          p.x + p.w * 0.45,
          qy,
          qy + 0.032,
          depth + 0.045,
          colors.doorEdge,
        );
      }
    return;
  }
  if (p.look === 'vent') {
    const rp = p.w * 0.35,
      y = p.y + 0.42;
    inPlane(out, 'metal', w, circle(p.x, y, rp, 14), colors.rockGray, depth + 0.023);
    inPlane(out, 'metal', w, circle(p.x, y, rp * 0.65, 14), colors.dark, depth + 0.035);
    return;
  }
  panel(
    out,
    'metal',
    w,
    p.x - 0.022,
    p.x + 0.022,
    p.y + 0.08,
    p.y + p.h * 0.66,
    depth + 0.028,
    colors.mullion,
  );
  panel(
    out,
    'metal',
    w,
    p.x - p.w * 0.46,
    p.x + p.w * 0.46,
    p.y + p.h * 0.41,
    p.y + p.h * 0.41 + 0.044,
    depth + 0.03,
    colors.mullion,
  );
  if (p.look === 'repair' || p.look === 'brickFrame') {
    const spring = p.y + p.h * 0.67;
    panel(
      out,
      'accent',
      w,
      p.x - p.w * 0.47,
      p.x + p.w * 0.47,
      spring,
      spring + 0.135,
      depth + 0.037,
      colors.redRepair,
    );
    if (p.look === 'brickFrame') {
      panel(
        out,
        'accent',
        w,
        p.x - p.w * 0.6,
        p.x - p.w * 0.43,
        p.y,
        p.y + p.h * 0.69,
        0.024,
        colors.redRepair,
      );
      panel(
        out,
        'accent',
        w,
        p.x + p.w * 0.43,
        p.x + p.w * 0.6,
        p.y,
        p.y + p.h * 0.69,
        0.024,
        colors.redRepair,
      );
    }
  }
}

function stoneVariation(out, w, edgeIndex, openings, lod) {
  if (lod < 2) return;
  const frontWall = edgeIndex === front;
  const courses = frontWall ? (lod === 3 ? 21 : 15) : lod === 3 ? 7 : 3;
  const maxY = frontWall ? wallEaves - 0.38 : 1.66;
  const shades = [colors.rubble, colors.rockGray, colors.rockWarm, colors.rockLight];
  for (let j = 0; j < courses; j++) {
    const base = 0.14 + (j * maxY) / courses;
    const count = frontWall ? Math.floor(w.length / 0.72) : Math.floor(w.length / 1.4);
    for (let i = 0; i < count; i++) {
      const seed = (i * 31 + j * 47 + edgeIndex * 13) % 97;
      if (seed < 49) continue;
      const x = 0.12 + ((i + (seed % 4) * 0.18) * (w.length - 0.7)) / count;
      const width = 0.19 + (seed % 13) * 0.021;
      const height = 0.14 + (seed % 6) * 0.024;
      if (
        openings.some(
          (p) =>
            x + width > p.x - p.w / 2 - 0.3 &&
            x < p.x + p.w / 2 + 0.3 &&
            base + height > p.y - (p.kind === 'rose' ? p.h / 2 : 0.12) &&
            base < p.y + (p.kind === 'rose' ? p.h / 2 : p.h) + 0.25,
        )
      )
        continue;
      const corners = [
        [x, base + 0.027],
        [x + width * 0.84, base],
        [x + width, base + height * 0.55],
        [x + width * 0.79, base + height],
        [x + 0.044, base + height * 0.9],
      ];
      inPlane(
        out,
        'foundation',
        w,
        corners,
        shades[seed % shades.length],
        0.012 + (seed % 3) * 0.007,
      );
    }
  }
  if (frontWall || edgeIndex === west) {
    for (let i = 0; i < (lod === 3 ? 13 : 10); i++) {
      const start = i % 2 === 0 ? 0.04 : 0.1;
      const width = i % 3 === 0 ? 0.46 : 0.31;
      const y = 1.15 + i * 0.61;
      panel(
        out,
        'trim',
        w,
        start,
        start + width,
        y,
        y + 0.28,
        0.021,
        i % 3 === 0 ? colors.rockGray : colors.trim,
      );
    }
  }
}
function buildWalls(out, lod) {
  for (let j = 0; j < outline.length; j++) {
    const w = wall(j),
      north = j === front || j === 2 || j === 3;
    const all = windows[j] ?? [];
    const active =
      lod > 0
        ? all
        : all.filter(
            (p) =>
              p.kind === 'rose' || p.look === 'door' || p.look === 'repair' || p.kind === 'point',
          );
    const holes = active.map((p) => aperture(p, lod));
    const slot = north ? 'foundation' : 'wall';
    const tint =
      j === front
        ? colors.rubble
        : j === 2 || j === 3 || j === south
          ? colors.limeShade
          : colors.lime;
    triangulate(
      out,
      slot,
      w,
      [
        [0, baseElevation],
        [w.length, baseElevation],
        [w.length, wallEaves],
        [0, wallEaves],
      ],
      holes,
      tint,
    );
    active.forEach((p, i) => {
      opening(out, w, p, holes[i], lod);
    });
    stoneVariation(out, w, j, active, lod);
  }
  if (lod > 0) {
    const w = wall(front);
    const g = mainPortalGrade;
    face(
      out,
      'foundation',
      [w.p(0.8, g, 0.58), w.p(3.82, g, 0.58), w.p(3.82, g, -0.03), w.p(0.8, g, -0.03)],
      up,
      colors.slab,
    );
    face(
      out,
      'foundation',
      [w.p(0.8, g - 0.12, 0.58), w.p(3.82, g - 0.12, 0.58), w.p(3.82, g, 0.58), w.p(0.8, g, 0.58)],
      w.normal,
      colors.slab,
    );
  }
}
function ridgeCross([a, b]) {
  const t = (ridgeZ - a[1]) / (b[1] - a[1]);
  return [mix(a[0], b[0], t), ridgeZ];
}
function roofHeight(z) {
  const run = z >= ridgeZ ? outline[0][1] - ridgeZ : ridgeZ - (outline[1][1] + outline[3][1]) / 2;
  return ridgeHeight - (Math.abs(z - ridgeZ) * (ridgeHeight - wallEaves)) / run;
}
function roofOutline(side, expanded) {
  const polygon = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if ((a[1] - ridgeZ) * side >= 0) polygon.push(a);
    if ((a[1] - ridgeZ) * (b[1] - ridgeZ) < 0) polygon.push(ridgeCross([a, b]));
  }
  const overhang = expanded ? 0.2 : 0;
  return polygon.map(([x, z]) => [
    x + Math.sign(x) * overhang,
    z === ridgeZ ? z : z + Math.sign(z - ridgeZ) * overhang,
  ]);
}
function roofPolygon(out, points, color, offset) {
  const tri = earcut(points.flat());
  for (let i = 0; i < tri.length; i += 3) {
    face(
      out,
      'roof',
      tri.slice(i, i + 3).map((j) => {
        const [x, z] = points[j];
        return [x, roofHeight(z) + offset, z];
      }),
      up,
      color,
    );
  }
}
function edgeCap(out, a, b, y1, y2, tint) {
  const w = edge(a, b, mappedSign);
  face(
    out,
    'siding',
    [w.p(0, y1 - 0.17), w.p(w.length, y2 - 0.17), w.p(w.length, y2), w.p(0, y1)],
    w.normal,
    tint,
  );
}
function buildRoof(out, lod) {
  for (const side of [-1, 1])
    roofPolygon(out, roofOutline(side, true), side > 0 ? colors.roofLight : colors.roof, 0.36);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      w = wall(i);
    const cross = (a[1] - ridgeZ) * (b[1] - ridgeZ) < 0 ? ridgeCross([a, b]) : null;
    const contour = cross ? [a, cross, b] : [a, b];
    const roofEnd = (p) => Math.max(wallEaves + 0.04, roofHeight(p[1]) + 0.36);
    for (let j = 0; j < contour.length - 1; j++) {
      const p = contour[j],
        q = contour[j + 1],
        r = roofEnd(p),
        s = roofEnd(q);
      face(
        out,
        'siding',
        [
          [p[0], wallEaves, p[1]],
          [q[0], wallEaves, q[1]],
          [q[0], s, q[1]],
          [p[0], r, p[1]],
        ],
        w.normal,
        i === front || i === south ? colors.fascia : colors.boards,
      );
      const span = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (lod > 1 && Math.max(s, r) > wallEaves + 1) {
        const count = Math.ceil(span / (lod === 3 ? 0.2 : 0.38));
        for (let k = 0; k < count; k++) {
          const a = (k + 0.12) / count,
            b = (k + 0.31) / count;
          const y1 = mix(r, s, a) - 0.06,
            y2 = mix(r, s, b) - 0.06;
          if (Math.min(y1, y2) < wallEaves + 0.12) continue;
          const offset = 0.012;
          const u0 = Math.hypot(p[0] - outline[i][0], p[1] - outline[i][1]);
          inPlane(
            out,
            'siding',
            w,
            [
              [u0 + a * span, wallEaves + 0.005],
              [u0 + b * span, wallEaves + 0.005],
              [u0 + b * span, y2],
              [u0 + a * span, y1],
            ],
            k % 4 === 0 ? colors.boardLight : colors.boardDark,
            offset,
          );
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const overhang = roofOutline(side, true),
      contact = roofOutline(side, false);
    for (let i = 0; i < overhang.length; i++) {
      const j = (i + 1) % overhang.length,
        p = overhang[i],
        q = overhang[j];
      if (p[1] === ridgeZ && q[1] === ridgeZ) continue;
      edgeCap(out, p, q, roofHeight(p[1]) + 0.36, roofHeight(q[1]) + 0.36, colors.fascia);
      const rake = ([x, z]) => [x, roofHeight(z) + 0.19, z];
      face(
        out,
        'siding',
        [rake(p), rake(q), rake(contact[j]), rake(contact[i])],
        [0, -1, 0],
        colors.fascia,
      );
    }
  }
  if (lod > 0) {
    const [p, q] = roofOutline(1, true)
      .filter((a) => a[1] === ridgeZ)
      .sort((a, b) => a[0] - b[0]);
    const a = [p[0], ridgeHeight + 0.339, ridgeZ - 0.135],
      b = [q[0], ridgeHeight + 0.339, ridgeZ - 0.135],
      c = [q[0], ridgeHeight + 0.47, ridgeZ],
      d = [p[0], ridgeHeight + 0.47, ridgeZ];
    face(out, 'roof', [a, b, c, d], up, colors.roofDark);
    face(
      out,
      'roof',
      [d, c, [q[0], a[1], ridgeZ + 0.135], [p[0], a[1], ridgeZ + 0.135]],
      up,
      colors.roofDark,
    );
  }
}
function build(out, lod) {
  buildWalls(out, lod);
  buildRoof(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
