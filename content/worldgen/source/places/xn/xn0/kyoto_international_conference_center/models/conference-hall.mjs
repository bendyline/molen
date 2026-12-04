import { readFileSync } from 'node:fs';
import { ShapeUtils, Vector2 } from 'three';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.96, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.97, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.93, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.07 },
};
const tint = {
  concrete: rgb('aeb0a6'),
  frame: rgb('c8c6b8'),
  pale: rgb('bebfb5'),
  base: rgb('a29f91'),
  roof: rgb('7e8582'),
  darkRoof: rgb('767d7b'),
  glass: rgb('637473'),
};
const map = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'));
const outline = map.localFootprint;
const ref = 'palette:#ffffff';

function face(out, surface, pts, color, hint = null) {
  let normal = normalFor(...pts);
  if (hint && normal.reduce((sum, value, i) => sum + value * hint[i], 0) < 0) {
    pts = [...pts].reverse();
    normal = normalFor(...pts);
  }
  const uv = pts.map(([x, y, z]) => [x + z, y]);
  if (pts.length === 3) out.addTriangle(surface, ref, pts, normal, uv, color);
  else out.addQuad(surface, ref, pts, normal, uv, color);
}

function foundations(out, detail) {
  const ring = detail === 0 ? outline.filter((_, i) => i % 2 === 0) : outline;
  const triangles = ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new Vector2(x, z)),
    [],
  );
  const top = ring.map(([x, z]) => [x, 2.1, z]);
  const bottom = ring.map(([x, z, y]) => [x, y, z]);
  for (const indices of triangles)
    face(
      out,
      'base',
      indices.map((i) => top[i]),
      tint.base,
      [0, 1, 0],
    );
  const orientation = Math.sign(
    ring.reduce(
      (a, p, i) =>
        a + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1],
      0,
    ),
  );
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const hint = [
      orientation * (ring[j][1] - ring[i][1]),
      0,
      orientation * (ring[i][0] - ring[j][0]),
    ];
    face(out, 'base', [bottom[i], top[i], top[j], bottom[j]], tint.base, hint);
  }
}
function splayedVolume(out, module, detail) {
  const { x, z, l, w, y, h, splay, roof } = module;
  const floor = [
    [-l, -w],
    [l, -w],
    [l, w],
    [-l, w],
  ].map(([a, b]) => [x + a, y, z + b]);
  const top = [
    [-l - splay, -w - 2.2],
    [l + splay, -w - 2.2],
    [l + splay, w + 2.2],
    [-l - splay, w + 2.2],
  ].map(([a, b]) => [x + a, y + h, z + b]);
  const sideNormal = [
    [0, 0, -1],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'concrete', [floor[i], top[i], top[j], floor[j]], tint.concrete, sideNormal[i]);
  }
  face(out, 'concrete', floor, tint.pale, [0, -1, 0]);
  const width = (l + splay) * 2;
  const ridgeFront = [x, y + h + roof, z + w + 2.3];
  const ridgeBack = [x, y + h + roof, z - w - 2.3];
  face(out, 'roof', [top[0], ridgeBack, ridgeFront, top[3]], tint.roof, [0, 1, 0]);
  face(out, 'roof', [ridgeBack, top[1], top[2], ridgeFront], tint.darkRoof, [0, 1, 0]);
  face(out, 'concrete', [top[3], ridgeFront, top[2]], tint.concrete, [0, 0, 1]);
  face(out, 'concrete', [top[0], top[1], ridgeBack], tint.concrete, [0, 0, -1]);
  if (!detail) return;
  for (const direction of [-1, 1]) {
    const n = direction > 0 ? [0, 0, 1] : [0, 0, -1];
    const y0 = y + h * 0.28,
      y1 = y + h * 0.66;
    const elevations = (yy) => z + direction * (w + (2.2 * (yy - y)) / h + 0.06);
    const a = x - width * 0.385,
      b = x + width * 0.385;
    face(
      out,
      'glass',
      [
        [a, y0, elevations(y0)],
        [b, y0, elevations(y0)],
        [b, y1, elevations(y1)],
        [a, y1, elevations(y1)],
      ],
      tint.glass,
      n,
    );
    const bays = detail === 2 ? Math.ceil(width / 5) : Math.ceil(width / 10);
    const step = (b - a) / bays;
    for (let j = 1; j < bays; j++) {
      const xx = a + j * step;
      beam(out, 'trim', [xx, y0, elevations(y0)], [xx, y1, elevations(y1)], 0.3, 0.34, tint.pale);
    }
    beam(out, 'trim', [a, y0, elevations(y0)], [b, y0, elevations(y0)], 0.37, 0.26, tint.frame);
  }
}
function crossFrames(out, x0, x1, z, height, detail) {
  const step = detail ? 12.8 : 22;
  for (let x = x0; x < x1; x += step) {
    const spread = detail ? 4.6 : 3.7;
    beam(out, 'trim', [x - spread, 2.1, z + 1], [x - 1.6, height, z - 4.2], 2.0, 2.55, tint.frame);
    beam(out, 'trim', [x + spread, 2.1, z + 1], [x + 1.6, height, z - 4.2], 2.0, 2.55, tint.frame);
    if (detail)
      beam(
        out,
        'trim',
        [x - spread + 0.7, 5, z + 0.35],
        [x + spread - 0.7, 5, z + 0.35],
        1.45,
        1.42,
        tint.frame,
      );
  }
}
function build(out, detail) {
  foundations(out, detail);
  for (const module of [
    { x: -120, z: 65, l: 27, w: 20, y: 2, h: 17.2, splay: 4.2, roof: 8.2 },
    { x: -104, z: 29, l: 18.5, w: 11, y: 2, h: 7.8, splay: 2.4, roof: 3.2 },
    { x: -62, z: 26, l: 19, w: 18, y: 4, h: 14.8, splay: 5.7, roof: 8.9 },
    { x: -25, z: 7, l: 20, w: 28, y: 4, h: 17.6, splay: 5.3, roof: 10.6 },
    { x: 18, z: -27, l: 13, w: 26, y: 4, h: 14.5, splay: 3.9, roof: 8.8 },
    { x: 46, z: -15, l: 17, w: 27, y: 5, h: 16.6, splay: 3.5, roof: 8.8 },
    { x: 66, z: 18, l: 16, w: 22, y: 5, h: 13.2, splay: 3.8, roof: 7.7 },
  ])
    splayedVolume(out, module, detail);
  crossFrames(out, -79, -37, 46, 17, detail);
  crossFrames(out, -39, -7, 34, 17.7, detail);
  crossFrames(out, 45, 83, 43, 17, detail);
  crossFrames(out, -144, -101, 86, 17.5, detail);
  B(out, 'concrete', -56, 2.1, 3.9, 41, 3.12, 11.3, tint.pale);
  B(out, 'glass', -54, 2.15, 9.55, 27.75, 2.86, 0.58, tint.glass);
  if (detail) {
    B(out, 'roof', 62, 19.36, 14, 22.5, 0.5, 3.4, tint.darkRoof);
    B(out, 'roof', -121, 24.7, 66.5, 38, 0.52, 4.1, tint.darkRoof);
    for (const x of [-19, 20, 44]) B(out, 'trim', x, 18.7, -14, 6.6, 1.6, 4.7, tint.pale);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
