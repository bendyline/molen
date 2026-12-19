import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import grades from '../grades.json' with { type: 'json' };
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  mortar: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  ash: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.99 },
  tan: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  dark: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
};
const [mortar, rock, cap, crust, straw, green] = [
  '82705a',
  '887460',
  'a09075',
  '9d8e77',
  'a59a6c',
  '8b8865',
].map(rgb);
const tones = [
  'a59c8c',
  '96755b',
  '978d80',
  'a89072',
  'a79b87',
  '886553',
  'ac9074',
  '9b8f84',
  'a68a7d',
  '8c8075',
].map(rgb);
const types = ['ash', 'tan', 'dark', 'tan', 'ash', 'tan', 'ash', 'dark', 'tan', 'dark'];
const { east, south } = site.axes;
const mix = (a, b, t) => a + (b - a) * t;
const P = (x, z) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const toLocal = ([x, z]) => [x * east[0] + z * east[1], x * south[0] + z * south[1]];
const at = ([x, z], y) => [x, y, z];
const seed = (a, b, c) => a * 137 + b * 47 + c * 43 + a * b * 13 + b * c * 7;

export function grade(x, z) {
  const { origin, cell, width, values } = grades;
  const sx = (x - origin[0]) / cell,
    sz = (z - origin[1]) / cell;
  const i = Math.min(width - 2, Math.max(0, Math.floor(sx))),
    j = Math.min(width - 2, Math.max(0, Math.floor(sz)));
  const m = values[i + j * width],
    n = values[i + 1 + j * width],
    a = values[i + (j + 1) * width],
    b = values[i + 1 + (j + 1) * width];
  return mix(mix(m, n, sx - i), mix(a, b, sx - i), sz - j);
}
const floor = (xz) => grade(...toLocal(xz));
function average(r) {
  return [0, 1].map((k) => r.reduce((sum, p) => sum + p[k], 0) / r.length);
}
function topHeight(p, height, group) {
  const [x, z] = toLocal(p);
  return (
    floor(p) + height + Math.sin((x + group * 0.37) * 0.62) * 0.036 + Math.cos(z * 0.38) * 0.023
  );
}
function topCap(o, edge, center, height, group, level) {
  const centerHeight = topHeight(center, height, group) + 0.024;
  const centerPoint = at(center, centerHeight);
  for (let j = 0; j < edge.length; j++) {
    const a = edge[j],
      b = edge[(j + 1) % edge.length],
      y = topHeight(a, height, group),
      yy = topHeight(b, height, group);
    const A = at(a, y),
      B = at(b, yy);
    tri(o, 'earth', centerPoint, A, B, cap);
    if (level !== 3) continue;
    const local = (u, v, rise) =>
      centerPoint.map((p, k) => p * (1 - u - v) + A[k] * u + B[k] * v + (k === 1 ? rise : 0));
    for (let i = 0; i < 6; i++) {
      const n = seed(j + i + 7, group + 1, i + 13);
      const r = 0.25 + (0.62 * (n % 53)) / 53,
        s = 0.16 + (0.62 * (n % 97)) / 97,
        u = r * s,
        v = r * (1 - s);
      const size = 0.022 + (n % 7) * 0.003;
      const tint = n % 5 < 3 ? crust : n % 5 === 3 ? straw : green;
      tri(
        o,
        'earth',
        local(u, v, 0.011),
        local(u + size, v, 0.012),
        local(u + 0.009, v + size, 0.014),
        tint,
      );
    }
  }
}

function cobble(o, f, u, y, w, h, n, level, graph, tint) {
  const rect = [
    [-0.48, -0.35],
    [-0.17, -0.49],
    [0.35, -0.45],
    [0.49, -0.1],
    [0.46, 0.26],
    [0.17, 0.49],
    [-0.32, 0.42],
    [-0.49, 0.05],
  ];
  const a = level === 2 ? rect.filter((_, i) => i % 2 === 0) : rect;
  const near = a.map(([x, z], i) => {
    const h0 = (((n + i * 7) % 7) - 3) * 0.037,
      w0 = (((n + i * 5) % 5) - 2) * 0.039;
    return f.P(u + w * (x + w0), y + h * (z + h0), 0.007);
  });
  const far = a.map(([x, z], i) => {
    const h0 = (((n + i * 7) % 7) - 3) * 0.029,
      w0 = (((n + i * 5) % 5) - 2) * 0.029;
    return f.P(u + w * (x * 0.81 + w0), y + h * (z * 0.76 + h0), 0.024 + (n % 7) * 0.0045);
  });
  const center = f.P(u, y, 0.031 + (n % 7) * 0.0045);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    tri(o, graph, center, far[i], far[j], tint);
    if (level === 3) {
      tri(o, graph, near[i], near[j], far[j], tint);
      tri(o, graph, near[i], far[j], far[i], tint);
    }
  }
}

function masonry(o, face, groundAt, height, group, side, level) {
  if (level < 1) return;
  const rows = level >= 2 ? 3 : 2;
  const pitch = [1, 0.83, 0.56, 0.36][level];
  const cols = Math.max(1, Math.round(face.length / pitch));
  const step = face.length / cols;
  for (let row = 0; row < rows; row++) {
    for (let j = 0; j < cols; j++) {
      const n = seed(group + 7, side + 2, row * cols + j + 10);
      const u = (j + 0.5 + ((n % 13) - 6) * 0.018) * step;
      const cellHeight = (height + 0.17) / rows;
      const y = groundAt(u) + (row + 0.5) * cellHeight - 0.16 + ((n % 11) - 5) * 0.006;
      const w = step * (0.87 + (n % 5) * 0.023),
        h = cellHeight * (0.72 + (n % 7) * 0.036);
      const index = n % tones.length;
      const graph = types[index];
      if (level === 1) {
        quad4(
          o,
          graph,
          face.P(u - w * 0.43, y - h * 0.42, 0.017),
          face.P(u + w * 0.46, y - h * 0.41, 0.017),
          face.P(u + w * 0.34, y + h * 0.4, 0.017),
          face.P(u - w * 0.31, y + h * 0.45, 0.017),
          tones[index],
        );
      } else {
        cobble(o, face, u, y, w, h, n, level, graph, tones[index]);
      }
    }
  }
}

function landform(o, section, height, group, level) {
  const outline = outwardRing(section.map((p) => P(...p)));
  const center = average(outline),
    edge = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      f = wallFace(a, b);
    const plan = (u) => [f.origin[0] + f.along[0] * u, f.origin[1] + f.along[1] * u];
    const n = level === 0 ? 1 : Math.max(1, Math.ceil(f.length / (level === 3 ? 1.18 : 2.12)));
    for (let j = 0; j < n; j++) {
      const c = (j / n) * f.length,
        d = ((j + 1) / n) * f.length,
        a = plan(c),
        b = plan(d);
      edge.push(a);
      const y = floor(a) - 0.31,
        yy = floor(b) - 0.31;
      const h = topHeight(a, height, group),
        hh = topHeight(b, height, group);
      quad4(
        o,
        'mortar',
        at(a, y),
        at(b, yy),
        at(b, hh - 0.034),
        at(a, h - 0.034),
        group === 0 ? mortar : rock,
      );
      quad4(o, 'ash', at(a, h - 0.034), at(b, hh - 0.034), at(b, hh), at(a, h), rock);
    }
    masonry(o, f, (u) => floor(plan(u)), height, group, i, level);
  }
  topCap(o, edge, center, height, group, level);
}

export function buildLevel(out, level) {
  for (const [i, ring] of site.rings.entries()) landform(out, ring, site.height[i], i, level);
}
export const buildSkyline = outward((out) => buildLevel(out, 0), { ground: ['earth'], grade: -2 });
export const buildDistrict = outward((out) => buildLevel(out, 1), { ground: ['earth'], grade: -2 });
export const buildStreet = outward((out) => buildLevel(out, 2), { ground: ['earth'], grade: -2 });
export const buildCloseup = outward((out) => buildLevel(out, 3), { ground: ['earth'], grade: -2 });
export const buildMaster = buildCloseup;
