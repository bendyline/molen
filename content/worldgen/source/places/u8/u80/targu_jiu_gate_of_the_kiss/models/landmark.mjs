import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  panel,
  rect,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.94 },
  paving: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const c = palette({
  ivory: 'd3c4a7',
  pale: 'd7cbaf',
  sand: 'c7b493',
  grayIvory: 'c7bda6',
  light: 'd4c9af',
  warm: 'bda987',
  rim: 'c2ad8d',
  reveal: 'aa9476',
  groove: '8b755a',
  stroke: 'a28b6c',
  cut: 'a38b6e',
  toe: 'baa990',
  slab: 'c9bfaa',
  slabShade: 'c1b6a3',
  joints: 'a49b88',
  soffit: 'c0b195',
});
const {
  axes: { along, cross },
  threshold,
  base,
  slabAcross,
  slabAlong,
  slabTop,
} = site;
const orient = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((method) => [
      method,
      (slot, ref, points, norm, uv, tint) => {
        const rotate = ([x, y, z]) => [x * along[0] + z * cross[0], y, x * along[1] + z * cross[1]];
        out[method](slot, ref, points.map(rotate), rotate(norm), uv, tint);
      },
    ]),
  );
const width = 6.45;
const pillar = 1.69;
const postTop = threshold + 3.32;
const top = threshold + 5.13;
const outer = width / 2;
const inner = outer - pillar;

function fill(out, slot, w, outline, d, tint, holes = []) {
  const cuts = [];
  const points = [...outline];
  for (const hole of holes) {
    cuts.push(points.length);
    points.push(...hole);
  }
  const tris = earcut(points.flat(), cuts);
  for (let i = 0; i < tris.length; i += 3)
    face(
      out,
      slot,
      tris.slice(i, i + 3).map((j) => w.p(...points[j], d)),
      w.normal,
      tint,
    );
}
const radians = (n, start = 0, length = 2 * Math.PI) =>
  Array.from({ length: n }, (_, i) => start + (length * i) / n);
const ring = (u, y, r, n) => radians(n).map((a) => [u + r * Math.cos(a), y + r * Math.sin(a)]);
const planeRect = (l, b, r, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];

function loft(out, w, prev, next, prevDepth, nextDepth, tint) {
  for (const [i, a] of prev.entries()) {
    const j = (i + 1) % prev.length;
    face(
      out,
      'stone',
      [
        w.p(...a, prevDepth),
        w.p(...prev[j], prevDepth),
        w.p(...next[j], nextDepth),
        w.p(...next[i], nextDepth),
      ],
      w.normal,
      tint,
    );
  }
}
function internalReturn(out, w, outline, depth, tint) {
  const start = w.p(0, 0),
    end = w.p(1, 0);
  const horiz = [end[0] - start[0], end[2] - start[2]];
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      du = b[0] - a[0],
      dy = b[1] - a[1];
    const normal = [-dy * horiz[0], du, -dy * horiz[1]];
    face(
      out,
      'stone',
      [w.p(...a, 0), w.p(...b, 0), w.p(...b, depth), w.p(...a, depth)],
      normal,
      tint,
    );
  }
}
function halfDisc(out, w, u, y, sgn, steps, lod) {
  const rx = 0.426,
    ry = 0.424,
    median = 0.02;
  const scale = (f) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const target = (i * Math.PI) / steps;
      return [
        u + sgn * (median + (1 - f) * rx * 0.4 + rx * f * Math.max(0, Math.sin(target))),
        y + ry * f * Math.cos(target),
      ];
    });
  const edge = scale(1),
    tint = sgn < 0 ? c.pale : c.ivory;
  if (lod === 0) {
    fill(out, 'stone', w, edge, -0.077, tint);
    return;
  }
  const middle = scale(0.68),
    inner = scale(0.3);
  loft(out, w, edge, middle, -0.054, 0.025, c.warm);
  loft(out, w, middle, inner, 0.025, 0.049, tint);
  fill(out, 'stone', w, inner, 0.049, tint);
}
function pillarFace(out, w, lod, isWarm) {
  const count = [8, 14, 22, 30][lod],
    center = w.length / 2,
    med = threshold + 2.638;
  const r = 0.623,
    circle = ring(center, med, r, count),
    trench = 0.021;
  const lower = planeRect(center - trench, base + 0.015, center + trench, med - r - 0.005);
  const upper = planeRect(center - trench, med + r + 0.005, center + trench, postTop - 0.008);
  const substrate = isWarm ? c.sand : c.ivory;
  fill(out, 'stone', w, planeRect(0, base, w.length, postTop), 0, substrate, [
    circle,
    lower,
    upper,
  ]);
  for (const slit of [lower, upper]) {
    fill(out, 'stone', w, slit, -0.033, c.cut);
    internalReturn(out, w, slit, -0.033, c.reveal);
  }
  const crest = ring(center, med, 0.569, count),
    inner = ring(center, med, 0.474, count);
  loft(out, w, circle, crest, 0, 0.026, c.rim);
  loft(out, w, crest, inner, 0.026, -0.08, c.reveal);
  fill(out, 'stone', w, inner, -0.081, c.groove);
  if (lod > 1) {
    const insideGroove = ring(center, med, 0.44, count);
    loft(out, w, inner, insideGroove, -0.08, -0.091, c.groove);
  }
  halfDisc(out, w, center, med, -1, [5, 8, 13, 19][lod], lod);
  halfDisc(out, w, center, med, 1, [5, 8, 13, 19][lod], lod);
  if (lod > 1) {
    const joint = threshold + 1.536;
    panel(out, 'stone', w, 0.025, center - 0.036, joint - 0.006, joint + 0.006, 0.007, c.stroke);
    panel(
      out,
      'stone',
      w,
      center + 0.036,
      w.length - 0.025,
      joint - 0.007,
      joint + 0.005,
      0.007,
      c.stroke,
    );
  }
}
function feet(out, lod) {
  const rectangles = [
    rect(-outer, -pillar / 2, -inner, pillar / 2),
    rect(inner, -pillar / 2, outer, pillar / 2),
  ];
  for (const [j, points] of rectangles.entries())
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % points.length];
      pillarFace(out, edge(a, b, areaSign(points)), lod, (i + j) % 3 === 2);
    }
}
function mark(out, w, a, b, thickness, shade, depth = 0.01) {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    mag = Math.hypot(u, v);
  if (mag < 0.0001) return;
  const x = (-v * thickness * 0.5) / mag,
    y = (u * thickness * 0.5) / mag;
  face(
    out,
    'stone',
    [
      w.p(a[0] - x, a[1] - y, depth),
      w.p(b[0] - x, b[1] - y, depth),
      w.p(b[0] + x, b[1] + y, depth),
      w.p(a[0] + x, a[1] + y, depth),
    ],
    w.normal,
    shade,
  );
}
function archStroke(out, w, x, y, width, rise, steps, shade, full = false) {
  const n = full ? steps * 2 : steps;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const a = ((full ? 2 : 1) * Math.PI * i) / n;
    return [x + width * 0.5 * Math.cos(a), y + rise * Math.sin(a)];
  });
  for (let i = 1; i < points.length; i++)
    mark(out, w, points[i - 1], points[i], full ? 0.01 : 0.013, shade);
}
function frieze(out, w, lod) {
  const bodyBottom = postTop + 0.086,
    bodyTop = top - 0.234;
  const n = w.length > 3 ? 16 : 4,
    stride = w.length / n;
  panel(out, 'stone', w, 0, w.length, bodyBottom, bodyTop, 0, c.light);
  for (const y of [3.94, 4.12, 4.29, 4.46].map((h) => threshold + h))
    mark(out, w, [0.012, y], [w.length - 0.012, y], 0.012, c.stroke);
  for (let i = 0; i < n; i++) {
    const left = i * stride,
      right = (i + 1) * stride,
      x = (left + right) * 0.5;
    if (i > 0) mark(out, w, [left, bodyBottom], [left, bodyTop], 0.01, c.stroke);
    if (lod === 0) continue;
    for (const u of [left + stride * 0.25, left + stride * 0.75]) {
      archStroke(out, w, u, threshold + 3.96, stride * 0.445, 0.065, [2, 3, 5, 7][lod], c.stroke);
      mark(out, w, [u, bodyBottom + 0.027], [u, threshold + 3.97], 0.011, c.stroke);
    }
    mark(out, w, [x, threshold + 4.47], [x, bodyTop - 0.1], 0.01, c.stroke);
    archStroke(out, w, x, bodyTop - 0.102, stride * 0.325, 0.07, [2, 4, 5, 7][lod], c.stroke, true);
    if (lod > 1)
      for (const side of [-1, 1]) {
        const u = x + side * stride * 0.12,
          s = x + side * stride * 0.34;
        mark(out, w, [u, threshold + 4.56], [s, threshold + 4.74], 0.009, c.stroke);
        mark(out, w, [s, threshold + 4.74], [s, threshold + 4.88], 0.009, c.stroke);
      }
  }
}
function band(out, low, high, halfX, halfZ, tint) {
  const bounds = rect(-halfX, -halfZ, halfX, halfZ);
  for (const [i, a] of bounds.entries()) {
    const b = bounds[(i + 1) % bounds.length];
    const e = edge(a, b, areaSign(bounds));
    panel(out, 'stone', e, 0, e.length, low, high, 0, tint);
  }
  const corners = (h) => bounds.map(([x, z]) => [x, h, z]);
  face(out, 'stone', corners(high), up, tint);
  face(out, 'stone', corners(low), [0, -1, 0], c.soffit);
}
function lintel(out, lod) {
  const halfX = 6.55 / 2 - 0.031,
    halfZ = 1.79 / 2 - 0.022;
  const bounds = rect(-halfX, -halfZ, halfX, halfZ);
  for (const [i, a] of bounds.entries()) {
    const b = bounds[(i + 1) % bounds.length];
    frieze(out, edge(a, b, areaSign(bounds)), lod);
  }
  band(out, postTop, postTop + 0.087, halfX + 0.008, halfZ + 0.008, c.ivory);
  band(out, top - 0.237, top, halfX + 0.031, halfZ + 0.022, c.pale);
}
function paving(out, lod) {
  const tiles = (x, z) => [slabAcross[x], slabTop[z][x], slabAlong[z]];
  for (let z = 0; z < slabAlong.length - 1; z++)
    for (let x = 0; x < slabAcross.length - 1; x++) {
      const points = [tiles(x, z), tiles(x + 1, z), tiles(x + 1, z + 1), tiles(x, z + 1)];
      const tint = (x + z) % 2 ? c.slab : c.slabShade;
      face(out, 'paving', [points[0], points[1], points[2]], up, tint);
      face(out, 'paving', [points[0], points[2], points[3]], up, tint);
      if (lod > 1) {
        const seam = (a, b) => {
          const dx = b[0] - a[0],
            dz = b[2] - a[2],
            length = Math.hypot(dx, dz);
          const p = ([x, y, z], s) => [
            x - (0.005 * s * dz) / length,
            y + 0.006,
            z + (0.005 * s * dx) / length,
          ];
          face(out, 'paving', [p(a, -1), p(b, -1), p(b, 1), p(a, 1)], up, c.joints);
        };
        if (x > 0) seam(points[0], points[3]);
        if (z > 0) seam(points[0], points[1]);
      }
    }
  const perimeter = [];
  for (let x = 0; x < slabAcross.length; x++) perimeter.push(tiles(x, 0));
  for (let z = 1; z < slabAlong.length; z++) perimeter.push(tiles(slabAcross.length - 1, z));
  for (let x = slabAcross.length - 2; x >= 0; x--) perimeter.push(tiles(x, slabAlong.length - 1));
  for (let z = slabAlong.length - 2; z > 0; z--) perimeter.push(tiles(0, z));
  for (const [i, a] of perimeter.entries()) {
    const b = perimeter[(i + 1) % perimeter.length];
    const normal = [b[2] - a[2], 0, a[0] - b[0]];
    face(
      out,
      'paving',
      [[a[0], a[1] - 0.092, a[2]], [b[0], b[1] - 0.092, b[2]], b, a],
      normal,
      c.toe,
    );
  }
}
function build(out, lod) {
  const o = orient(out);
  paving(o, lod);
  feet(o, lod);
  lintel(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
