import { createRequire } from 'node:module';
import {
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earth = createRequire(
  new URL('../../../../../../../../packages/worldgen-earth/package.json', import.meta.url),
);
const { default: earcut } = worldgen('earcut');
const { difference, intersection } = earth('polygon-clipping');

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const { outlineUv, routeUv, foundation, passage, tower, turrets } = site.shape;
const basalt = ['ab9b81', 'b3a287', 'aa9a7e', 'b1a087', 'ad9d82', 'ac9c81', 'b09f86'].map(rgb);
const stone = rgb('b0a286'),
  dressed = rgb('b9ab91'),
  shadow = rgb('837760'),
  reveal = rgb('a39882'),
  base = rgb('9e8f76'),
  dark = rgb('42382c');
const P = ([x, z], y) => [x, y, z];
const asPolygon = (ring) => [[close(ring)]];
const close = (ring) => [...ring, ring[0]];
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const norm = (p) => p.map((v) => v / Math.hypot(...p));
const translate = (p, n, d) => p.map((x, i) => x + n[i] * d);
function place(out, slot, points, color, facing) {
  const [a, b, c] = points;
  const ab = sub(b, a),
    ac = sub(c, a);
  const n = [
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  ];
  const flip = n.reduce((v, s, i) => v + s * facing[i], 0) < 0;
  if (points.length === 3) tri(out, slot, a, ...(flip ? [c, b] : [b, c]), color);
  else quad4(out, slot, a, ...(flip ? [points[3], c, b] : [b, c, points[3]]), color);
}
function stroke(p, q) {
  const d = norm(sub(q, p));
  return [-d[1], d[0]];
}
const path = [
  translate(routeUv[0], norm(sub(routeUv[0], routeUv[1])), 2.35),
  ...routeUv,
  translate(routeUv.at(-1), norm(sub(routeUv.at(-1), routeUv.at(-2))), 2.35),
];
const miters = path.map((p, i) => {
  const before = i === 0 ? stroke(p, path[1]) : stroke(path[i - 1], p);
  const after = i + 1 === path.length ? before : stroke(p, path[i + 1]);
  const mid = norm(before.map((v, j) => v + after[j]));
  return mid.map((x) => x / dot(mid, before));
});
const left = path.map((p, i) => translate(p, miters[i], -passage.half));
const right = path.map((p, i) => translate(p, miters[i], passage.half));
const mouth = asPolygon([...left, ...right.slice().reverse()]);
const footprint = asPolygon(outlineUv);
const mass = difference(footprint, mouth);
const nativeEdges = outwardRing(outlineUv);
function onEdge(p) {
  for (const [i, a] of nativeEdges.entries()) {
    const b = nativeEdges[(i + 1) % nativeEdges.length];
    const d = sub(b, a),
      v = sub(p, a),
      length = Math.hypot(...d);
    if (
      Math.abs(cross(d, v)) / length < 1e-6 &&
      dot(d, v) > -1e-6 &&
      dot(d, v) < length * length + 1e-6
    )
      return wallFace(a, b);
  }
  return null;
}
function groundGrade(p) {
  const edges = outlineUv
    .map((q, i) => [Math.hypot(...sub(p, q)), site.shape.ground[i]])
    .sort((a, b) => a[0] - b[0]);
  return edges[0][1];
}
function passageShell(out) {
  for (const polygon of mass) {
    for (const [i, raw] of polygon.entries()) {
      const ring = i === 0 ? outwardRing(raw) : outwardRing(raw).reverse();
      for (const [j, a] of ring.entries()) {
        const b = ring[(j + 1) % ring.length];
        const F = wallFace(a, b),
          mid = lerp(a, b, 0.5),
          exterior = onEdge(mid);
        if (F.length < 0.004) continue;
        if (exterior) {
          const qa = groundGrade(a) + 0.187,
            qb = groundGrade(b) + 0.187;
          quad4(
            out,
            'base',
            F.P(0, foundation),
            F.P(F.length, foundation),
            F.P(F.length, qb),
            F.P(0, qa),
            base,
          );
          quad4(
            out,
            'stone',
            F.P(0, qa),
            F.P(F.length, qb),
            F.P(F.length, passage.stop),
            F.P(0, passage.stop),
            stone,
          );
        } else {
          quad4(
            out,
            'ashlar',
            F.P(0, foundation),
            F.P(F.length, foundation),
            F.P(F.length, passage.stop),
            F.P(0, passage.stop),
            reveal,
          );
        }
      }
    }
  }
}
function interpolateHeight(p, points, heights) {
  const [a, b, c] = points;
  const ab = sub(b, a),
    ac = sub(c, a),
    v = sub(p, a),
    d = cross(ab, ac);
  const s = cross(v, ac) / d,
    t = cross(ab, v) / d;
  return heights[0] + (heights[1] - heights[0]) * s + (heights[2] - heights[0]) * t;
}
function archPiece(out, piece, heights, level) {
  for (const polygon of intersection(asPolygon(piece), footprint)) {
    const sheet = polygon[0].slice(0, -1);
    const ys = sheet.map((p) => interpolateHeight(p, piece, heights));
    const indices = earcut(sheet.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const part = indices.slice(i, i + 3).map((j) => P(sheet[j], ys[j]));
      place(out, 'ashlar', part, reveal, [0, -1, 0]);
    }
    for (const [k, a] of sheet.entries()) {
      const j = (k + 1) % sheet.length,
        b = sheet[j];
      const F = onEdge(lerp(a, b, 0.5));
      if (!F || Math.hypot(...sub(a, b)) < 0.008) continue;
      const normal = [F.normal[0], 0, F.normal[1]];
      place(
        out,
        'stone',
        [P(a, ys[k]), P(b, ys[j]), P(b, passage.stop), P(a, passage.stop)],
        stone,
        normal,
      );
      if (level === 0) continue;
      const offset = (p) => translate(p, F.normal, 0.034);
      const e = offset(a),
        f = offset(b);
      place(
        out,
        'ashlar',
        [P(e, ys[k]), P(f, ys[j]), P(f, ys[j] + 0.174), P(e, ys[k] + 0.174)],
        dressed,
        normal,
      );
      place(
        out,
        'ashlar',
        [P(a, ys[k]), P(b, ys[j]), P(f, ys[j]), P(e, ys[k])],
        shadow,
        [0, -1, 0],
      );
    }
  }
}
function passageVault(out, level) {
  const arc = pointedArch(passage.half, passage.rise, level === 0 ? 3 : 8);
  for (let i = 0; i + 1 < path.length; i++) {
    for (let j = 0; j + 1 < arc.length; j++) {
      const [a, ay] = arc[j],
        [b, by] = arc[j + 1],
        y = ay + passage.spring,
        h = by + passage.spring;
      const A = translate(path[i], miters[i], a),
        B = translate(path[i], miters[i], b);
      const C = translate(path[i + 1], miters[i + 1], b),
        D = translate(path[i + 1], miters[i + 1], a);
      archPiece(out, [A, B, C], [y, h, h], level);
      archPiece(out, [A, C, D], [y, h, y], level);
    }
  }
}
function wall(out, F, a, b, lo, hi, d, slot, color) {
  if (b - a < 0.00001 || hi - lo < 0.00001) return;
  quad4(out, slot, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), color);
}
function blindArch(out, F, level) {
  const u = F.length * 0.497,
    width = 1.28,
    sill = 5.703,
    spring = 8.179,
    rise = 1.369;
  const path = pointedArch(width, rise, level === 1 ? 4 : 9);
  wall(out, F, 0, u - width, passage.stop, tower.walk, 0, 'stone', stone);
  wall(out, F, u + width, F.length, passage.stop, tower.walk, 0, 'stone', stone);
  wall(out, F, u - width, u + width, passage.stop, sill, 0, 'stone', stone);
  const depth = -0.453;
  for (const [i, [a, y]] of path.slice(0, -1).entries()) {
    const [b, h] = path[i + 1],
      Y = spring + y,
      H = spring + h;
    quad4(
      out,
      'stone',
      F.P(u + a, Y),
      F.P(u + b, H),
      F.P(u + b, tower.walk),
      F.P(u + a, tower.walk),
      stone,
    );
    quad4(
      out,
      'ashlar',
      F.P(u + a, Y, depth),
      F.P(u + b, H, depth),
      F.P(u + b, H),
      F.P(u + a, Y),
      reveal,
    );
    quad4(
      out,
      'ashlar',
      F.P(u + a, Y, 0.017),
      F.P(u + b, H, 0.017),
      F.P(u + b, H + 0.151, 0.017),
      F.P(u + a, Y + 0.151, 0.017),
      dressed,
    );
    const middle = (a + b) / 2;
    quad4(
      out,
      'ashlar',
      F.P(u + a, sill, depth),
      F.P(u + b, sill, depth),
      F.P(u + b, H, depth),
      F.P(u + a, Y, depth),
      middle < -0.1 ? dressed : reveal,
    );
  }
  const open = -depth;
  fbox(out, 'ashlar', F, u - width, u + width, sill - 0.097, sill, depth, 0.067, dressed);
  for (const sign of [-1, 1]) {
    const t = u + sign * width;
    const a = F.P(t, sill),
      b = F.P(t, spring),
      c = F.P(t, spring, -open),
      d = F.P(t, sill, -open);
    const direction = [F.along[0] * -sign, 0, F.along[1] * -sign];
    place(out, 'ashlar', [a, b, c, d], reveal, direction);
  }
  wall(out, F, u - 0.093, u + 0.093, sill + 0.481, sill + 1.681, depth + 0.009, 'shade', dark);
}
function stoneRelief(out, F, edge, level) {
  if (level < 2 || F.length < 2.2) return;
  for (let row = 0; row < 12; row++) {
    const y = passage.stop + 0.24 + row * 0.479;
    for (let i = 0; i < Math.floor(F.length / 0.75); i++) {
      if ((row * 11 + i * 17 + edge) % 5 < 2) continue;
      const start = 0.107 + i * 0.73 + (row % 2) * 0.244;
      const end = start + 0.53 + (i % 3) * 0.03;
      if (end > F.length - 0.266) continue;
      if (edge === 4 && Math.abs((start + end) * 0.5 - F.length * 0.497) < 1.67) continue;
      const tone = basalt[(row + i * 3 + edge) % basalt.length];
      fbox(
        out,
        'stone',
        F,
        start,
        end,
        y,
        y + 0.213,
        -0.017,
        0.026 + ((edge + row + i) % 3) * 0.018,
        tone,
      );
    }
  }
}
function cap(out, ring, y, color) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    place(
      out,
      'stone',
      idx.slice(i, i + 3).map((n) => P(ring[n], y)),
      color,
      [0, 1, 0],
    );
  }
}
function rampart(out, ring, deck, top, merlon, palette, level) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (F.length < 0.175) continue;
    const bands = Math.max(1, Math.floor(F.length / 1.78)),
      spacing = F.length / bands;
    const thick = Math.min(F.length * 0.3, 0.446);
    if (level === 0) {
      wall(out, F, 0, F.length, deck - 0.051, top, 0, 'ashlar', palette);
      if (F.length > 1.11)
        fbox(
          out,
          'ashlar',
          F,
          spacing * 0.12,
          spacing * 0.78,
          top - 0.029,
          merlon,
          -thick,
          0,
          palette,
        );
      continue;
    }
    fbox(out, 'ashlar', F, 0, F.length, deck - 0.051, top, -thick, 0, palette);
    if (F.length < 0.44) continue;
    for (let n = 0; n < bands; n++) {
      fbox(
        out,
        'ashlar',
        F,
        (n + 0.112) * spacing,
        (n + 0.763) * spacing,
        top - 0.029,
        merlon,
        -thick,
        0,
        palette,
      );
    }
  }
}
const topRing = outwardRing(outlineUv.filter((_, i) => i !== 4));
function upper(out, level) {
  for (const [i, a] of topRing.entries()) {
    const b = topRing[(i + 1) % topRing.length],
      F = wallFace(a, b);
    const feature = F.length > 5.95 && a[1] < -4.69 && b[1] < -4.69;
    const color = basalt[(i * 3 + 3) % basalt.length];
    if (feature && level > 0) blindArch(out, F, level);
    else wall(out, F, 0, F.length, passage.stop, tower.walk, 0, 'stone', color);
    if (!feature) stoneRelief(out, F, i, level);
    if (level > 0 && F.length > 2.19 && !feature) {
      const at = F.length * 0.484;
      wall(
        out,
        F,
        at - 0.087,
        at + 0.087,
        tower.walk - 2.273,
        tower.walk - 0.943,
        0.015,
        'shade',
        dark,
      );
    }
  }
  cap(out, topRing, tower.walk, base);
  rampart(out, topRing, tower.walk, tower.parapet, tower.merlonTop, dressed, level);
  for (const [i, t] of turrets.entries()) {
    const ring = outwardRing(t.indices.map((j) => outlineUv[j]));
    for (const [j, a] of ring.entries()) {
      const b = ring[(j + 1) % ring.length],
        F = wallFace(a, b);
      const color = basalt[(i + j * 3) % basalt.length];
      wall(out, F, 0, F.length, tower.walk - 0.04, t.cap, 0, 'stone', color);
      if (level > 0 && F.length > 0.77 && j % 2 === 0)
        wall(
          out,
          F,
          F.length * 0.49 - 0.055,
          F.length * 0.49 + 0.055,
          t.cap - 2.47,
          t.cap - 0.411,
          0.014,
          'shade',
          dark,
        );
    }
    cap(out, ring, t.cap, base);
    rampart(out, ring, t.cap, t.cap + 0.193, t.notch, dressed, level);
  }
}
function build(out, level) {
  passageShell(out);
  passageVault(out, level);
  upper(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
