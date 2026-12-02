import { readFileSync } from 'node:fs';
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';

import { resolveArchitecturalSurface } from '../../../../../../../../packages/worldgen/scripts/architectural-surface-authoring.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(
  readFileSync(new URL('../relief-controls.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''),
);
export const surfaces = { limestone: surface('wall', 'stone_limestone_raw', 0.98) };
export const limestone = resolveArchitecturalSurface(surfaces.limestone);
const colors = palette({ ochre: 'bb9e82', lichen: '9a9f8d', stone: 'b7b4a8', fissure: '939189' });
const mixTint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) * clamp(x) * (3 - 2 * clamp(x));
const [ox, oy] = site.traceFrame.originImagePx;
const [sx, sy] = site.traceFrame.metresPerImagePixel;
const photoToModel = ([u, v]) => [(u - ox) * sx, (oy - v) * sy];
const forms = site.faces.map(({ outline, ...style }) => ({
  ...style,
  points: outline.map(photoToModel),
}));
const cuts = site.fissures.map(({ trace, ...style }) => ({
  ...style,
  points: trace.map(photoToModel),
}));
const pits = site.recesses.map(({ center, sigma, depth }) => ({
  center: photoToModel(center),
  scale: [sigma[0] * sx, sigma[1] * sy],
  depth,
}));
function distanceSq(x, y, [a, b], [c, d]) {
  const dx = c - a,
    dy = d - b;
  const t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy));
  const l = x - a - t * dx,
    m = y - b - t * dy;
  return l * l + m * m;
}
function measure(x, y, points, closed) {
  let dist = Infinity,
    inside = false;
  const first = closed ? 0 : 1;
  for (let i = first; i < points.length; i++) {
    const a = points[(i + points.length - 1) % points.length],
      b = points[i];
    dist = Math.min(dist, distanceSq(x, y, a, b));
    if (closed && a[1] > y !== b[1] > y && x < a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]))
      inside = !inside;
  }
  return [Math.sqrt(dist), inside];
}
function carving(x, y, scale) {
  let value = 0;
  for (const { points, height, edge } of forms) {
    const [d, inset] = measure(x, y, points, true);
    const feather = edge * scale;
    const transition = smooth(0.42 + ((inset ? d : -d) / feather) * 0.65);
    value = Math.max(value, height * transition);
  }
  return value;
}
function details(x, y, level) {
  const attenuation = [0.5, 0.71, 0.88, 1][level];
  const sculpt = carving(x, y, [2.2, 1.58, 1.12, 1][level]);
  const chisel =
    (Math.sin(x * 41 + y * 52) + Math.cos(x * 61 - y * 46) + Math.sin(y * 97 + x * 29)) * 0.0012;
  const fissure = cuts.reduce((sum, { depth, radius, points }) => {
    const [d] = measure(x, y, points, false);
    return sum + depth * smooth(1 - d / (radius * [2.2, 1.5, 1.05, 1][level]));
  }, 0);
  const pocket = pits.reduce((n, { center: [a, b], scale: [p, q], depth }) => {
    const u = (x - a) / p,
      v = (y - b) / q;
    return n + depth * Math.exp(-0.5 * (u * u + v * v));
  }, 0);
  const detailFactor =
    smooth((2.35 - Math.abs(x)) / 0.38) * smooth((y + 0.65) / 0.37) * smooth((3.53 - y) / 0.37);
  const z = chisel * attenuation + sculpt - (fissure + pocket) * attenuation;
  const cool = smooth(
    0.39 +
      0.27 * Math.sin(x * 1.8 + y * 2.35) +
      0.21 * Math.cos(x * 2.3 - y * 1.5) +
      0.1 * Math.sin(5.21 * y + 1.1 * x),
  );
  const mineral = smooth(0.64 + 0.15 * Math.sin(y * 5.2 - x * 1.05) - 0.38 * cool);
  const patina = mixTint(
    mixTint(colors.stone, colors.lichen, 0.64 * cool),
    colors.ochre,
    0.39 * mineral,
  );
  const tint = mixTint(patina, colors.fissure, clamp((fissure + pocket) * 5));
  return { z: z * detailFactor, tint };
}
export function buildRelief(
  level,
  divisions = [
    [22, 18],
    [49, 38],
    [98, 77],
    [166, 130],
  ][level],
) {
  const [nx, ny] = divisions;
  const x0 = -2.35,
    y0 = -0.65,
    width = 4.7,
    height = 4.18;
  const dx = width / nx,
    dy = height / ny;
  const vertexCount = (nx + 1) * (ny + 1),
    triangleCount = 2 * nx * ny;
  const positions = new Float32Array(vertexCount * 3),
    normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2),
    colors = new Uint8Array(vertexCount * 3);
  const indices = new Uint32Array(triangleCount * 3);
  const samples = Array.from({ length: ny + 3 }, (_, j) =>
    Array.from({ length: nx + 3 }, (_, i) => details(x0 + dx * (i - 1), y0 + dy * (j - 1), level)),
  );
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const index = j * (nx + 1) + i,
        y = y0 + dy * j,
        x = x0 + dx * i;
      const { z, tint } = samples[j + 1][i + 1];
      const sx = (samples[j + 1][i + 2].z - samples[j + 1][i].z) / (2 * dx);
      const sy = (samples[j + 2][i + 1].z - samples[j][i + 1].z) / (2 * dy);
      positions.set([x, y, z], index * 3);
      normals.set([-sx, -sy, 1], index * 3);
      uvs.set([x / limestone.repeat[0], y / limestone.repeat[1]], index * 2);
      colors.set(
        tint.map((v) => Math.round(clamp(v) * 255)),
        index * 3,
      );
      if (i < nx && j < ny) {
        const a = index,
          b = a + 1,
          d = a + nx + 1,
          c = d + 1;
        indices.set((i + j) % 2 === 0 ? [a, b, c, a, c, d] : [a, b, d, b, c, d], 6 * (j * nx + i));
      }
    }
  // A central difference cuts across a deep fissure. Limit that normal where
  // the two nearby slopes disagree, then blend continuously at shared vertices.
  const limits = new Float32Array(vertexCount).fill(1);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3,
      b = indices[i + 1] * 3,
      c = indices[i + 2] * 3;
    const ux = positions[b] - positions[a],
      uy = positions[b + 1] - positions[a + 1],
      uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a],
      vy = positions[c + 1] - positions[a + 1],
      vz = positions[c + 2] - positions[a + 2];
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    for (const at of [a, b, c]) {
      const horizontal = x * normals[at] + y * normals[at + 1];
      if (horizontal < -z) limits[at / 3] = Math.min(limits[at / 3], (-0.95 * z) / horizontal);
    }
  }
  for (let i = 0; i < vertexCount; i++) {
    const at = i * 3,
      x = normals[at] * limits[i],
      y = normals[at + 1] * limits[i],
      n = Math.hypot(x, y, 1);
    normals.set([x / n, y / n, 1 / n], at);
  }
  return {
    positions,
    normals,
    uvs,
    colors,
    indices,
    triangleCount,
    vertexCount,
    groups: [
      { start: 0, count: indices.length, slot: limestone.surface.slot, materialRef: limestone.ref },
    ],
    bytes:
      positions.byteLength +
      normals.byteLength +
      uvs.byteLength +
      colors.byteLength +
      indices.byteLength,
  };
}
