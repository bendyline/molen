import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { buildRelief, limestone, surfaces } from './relief-for-cliff.mjs';

export { limestone, surfaces };

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const native = floorSampler(site.stock);
const paletteStone = palette({
  pale: 'b9b5a6',
  exposed: 'c4c0b1',
  mineral: 'b9a18a',
  shade: '939688',
  lichen: '868b75',
  top: '9a9a86',
});
const { right, outward } = site.axes;
const width = site.coreWidthMetres;
const elevation = site.reliefBaseAboveStepsMetres;
const step = (n) => {
  const f = Math.min(1, Math.max(0, n));
  return f * f * (3 - 2 * f);
};
const blend = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const toe = 1.1,
  rear = -48;

function scarpOffset(x) {
  const next = site.scarp.findIndex(([station]) => station > x);
  const [a, b] = site.scarp.slice(next - 1, next + 1);
  const z = mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  return (z + 19.6) * 0.48 * step((Math.abs(x) - 6) / 25);
}

function edgeWeather(x, y) {
  const level = y + 0.043 * x + 0.46 * Math.sin(x * 0.139);
  const bedding = step(0.54 + 0.62 * Math.sin(level * 1.46));
  const warm = step(0.46 + 0.31 * Math.cos(level * 0.58) + 0.2 * Math.sin(x * 0.31 + y * 0.19));
  const crack = step(0.14 + 0.76 * Math.cos(x * 0.45 + Math.sin(y * 0.085)));
  const face = blend(paletteStone.pale, paletteStone.exposed, step((Math.abs(x) - 6) / 35));
  const band = blend(face, paletteStone.mineral, warm * bedding * 0.85);
  return blend(
    blend(band, paletteStone.shade, crack * 0.4),
    paletteStone.lichen,
    0.1 * (1 - bedding),
  );
}

function cliffDepth(x, y) {
  const level = y + 0.041 * x + 0.55 * Math.sin(x * 0.157);
  const strata = [3.9, 9.1, 15.7, 19.8, 26.5, 29.6, 34.8, 40.6];
  const shelf = strata.reduce((offset, height, i) => {
    const raised =
      step((level - height + 0.9) / 1.4) * (1 - step((level - height - 1.2) / (2.9 + (i % 3))));
    return offset + raised * (i % 3 === 0 ? 0.86 : 0.57);
  }, 0);
  const crack =
    (Math.cos(x * 0.49 + Math.sin(y * 0.09)) + 0.32 * Math.cos(x * 1.06 - y * 0.081)) * 0.49;
  const columns =
    (1.16 * Math.sin(x * 0.167 + Math.sin(y * 0.081)) +
      0.68 * Math.cos(x * 0.275 - y * 0.047) +
      0.46 * Math.sin(x * 0.062 + y * 0.133)) *
    step((Math.abs(x) - 6) / 27);
  const rock = 0.5 * Math.sin(x * 0.18 + y * 0.049) + 0.1 * Math.cos(y * 0.92 - x * 0.74) + columns;
  const smoothPlate = step(Math.hypot(x * 0.26, (y - elevation - 1.4) * 0.28) / 1.1);
  return Math.min(
    toe,
    -0.052 * (y - elevation) + (0.14 + 0.86 * smoothPlate) * (shelf + crack + rock - 0.45),
  );
}

function crest(x, depth) {
  const base = mix(44, Math.max(32, native([x, depth - 13]) + 3.1), step((Math.abs(x) - 7) / 33));
  return base + 1.28 * Math.cos(x * 0.141) + 0.74 * Math.sin(x * 0.37) + 0.38 * Math.sin(x * 0.89);
}

export function buildCliff(level) {
  const [nx, ny, outer, lower, upper, roofCuts] = [
    [10, 8, 5, 5, 5, 4],
    [24, 18, 14, 6, 6, 5],
    [58, 44, 25, 9, 9, 7],
    [128, 104, 43, 12, 12, 8],
  ][level];
  const panel = buildRelief(level, [nx, ny]);
  const points = [],
    colors = [],
    uv = [];
  const indices = [...panel.indices];
  function vertex([x, y, z], color, u, v) {
    const index = points.length / 3;
    points.push(x * right[0] + z * outward[0], y, x * right[1] + z * outward[1]);
    colors.push(...color.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)));
    uv.push(u / limestone.repeat[0], v / limestone.repeat[1]);
    return index;
  }
  const panelPoint = (i) => [panel.positions[i * 3], panel.positions[i * 3 + 1]];
  const shoulderBlend = (x) => step((width / 2 - Math.abs(x)) / 16);
  for (let i = 0; i < panel.vertexCount; i++) {
    const [x, py] = panelPoint(i),
      y = elevation + py;
    const padDistance = Math.min(x + 2.35, 2.35 - x, py + 0.65, 3.53 - py);
    const tintWeight = step(padDistance / 0.78) * 0.28;
    const authoredTint = [0, 1, 2].map((c) => panel.colors[i * 3 + c] / 255);
    vertex(
      [x, y, cliffDepth(x, y) + panel.positions[i * 3 + 2]],
      blend(edgeWeather(x, y), authoredTint, tintWeight),
      x,
      y,
    );
  }
  const outerStation = (i) =>
    i === 0 ? width / 2 : mix(width / 2 - 16, 2.35, (i - 1) / (outer - 1));
  const xStations = [
    ...Array.from({ length: outer }, (_, i) => -outerStation(i)),
    ...Array.from({ length: nx + 1 }, (_, i) => panelPoint(i)[0]),
    ...Array.from({ length: outer }, (_, i) => outerStation(outer - i - 1)),
  ];
  const extend = (x, band, r) => {
    const strength = shoulderBlend(x);
    const offset = scarpOffset(x);
    const sideV = (band + r) / 3;
    const lo = elevation + panelPoint(0)[1],
      hi = elevation + panelPoint(ny * (nx + 1))[1];
    const cuts = [native([x, toe + offset]) - 0.34, lo, hi, crest(x, offset - 25)];
    const height = mix(cuts[band], cuts[band + 1], r);
    const z =
      mix(
        mix(toe - 3.8, -21.8, sideV),
        mix(cliffDepth(x, height), toe, band === 0 ? step(1 - r * 5) : 0),
        strength,
      ) + offset;
    const y = mix(native([x, z]) - 0.34, height, strength);
    return [x, y, z];
  };
  const rows = [];
  for (let j = -lower; j <= ny + upper; j++) {
    const band = j < 0 ? 0 : j <= ny ? 1 : 2;
    const fraction = j < 0 ? 1 + j / lower : j <= ny ? j / ny : (j - ny) / upper;
    const row = xStations.map((x, i) => {
      const inner = i - outer;
      if (j >= 0 && j <= ny && inner >= 0 && inner <= nx) return j * (nx + 1) + inner;
      const p = extend(x, band, fraction);
      return vertex(p, edgeWeather(...p), x, p[1]);
    });
    const before = rows.at(-1);
    if (before)
      for (let i = 0; i < row.length - 1; i++) {
        if (j > 0 && j <= ny && i >= outer && i < outer + nx) continue;
        indices.push(before[i], before[i + 1], row[i + 1], before[i], row[i + 1], row[i]);
      }
    rows.push(row);
  }
  const shoulder = xStations.map((x) => extend(x, 2, 1));
  let last = rows.at(-1);
  for (let j = 1; j <= roofCuts; j++) {
    const t = j / roofCuts;
    const along = shoulder.map(([x, y, z]) => {
      // Withdraw the rock cap toward the scarp before the mapped southeast fortress trail.
      const back = rear + scarpOffset(x) * 0.55 + 12 * step((x - 62) / 17);
      const zz = mix(z, back, t);
      const amount = shoulderBlend(x);
      const ground = native([x, zz]);
      const top = mix(y, native([x, back]) - 0.36, t);
      const crown =
        mix(ground - 0.34, top, amount) +
        Math.sin(x * 0.3 - zz * 0.34) * 0.31 * amount * Math.sin(t * Math.PI);
      const rr = blend(edgeWeather(x, y), paletteStone.top, step(t * 2));
      return vertex([x, crown, zz], rr, x, zz);
    });
    for (let i = 0; i < along.length - 1; i++)
      indices.push(last[i], last[i + 1], along[i + 1], last[i], along[i + 1], along[i]);
    last = along;
  }
  const normals = Array(points.length).fill(0);
  const faceNormals = [];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((n) => n * 3);
    const span = (end) => [0, 1, 2].map((axis) => points[end + axis] - points[a + axis]);
    const n = normalize(cross(span(b), span(c)));
    faceNormals.push(n);
    for (const k of [a, b, c]) for (let axis = 0; axis < 3; axis++) normals[k + axis] += n[axis];
  }
  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= length;
    normals[i + 1] /= length;
    normals[i + 2] /= length;
  }
  for (const [i, normal] of faceNormals.entries()) {
    for (let j = i * 3; j < (i + 1) * 3; j++) {
      const original = indices[j],
        at = original * 3;
      if (normal.reduce((dot, value, k) => dot + value * normals[at + k], 0) > 0.04) continue;
      indices[j] = points.length / 3;
      points.push(...points.slice(at, at + 3));
      colors.push(...colors.slice(at, at + 3));
      uv.push(...uv.slice(original * 2, original * 2 + 2));
      normals.push(...normal);
    }
  }
  const positions = Float32Array.from(points),
    normalBuffer = Float32Array.from(normals);
  const uvs = Float32Array.from(uv),
    colorBuffer = Uint8Array.from(colors),
    faces = Uint32Array.from(indices);
  return {
    positions,
    normals: normalBuffer,
    uvs,
    colors: colorBuffer,
    indices: faces,
    vertexCount: points.length / 3,
    triangleCount: indices.length / 3,
    groups: [
      { start: 0, count: faces.length, slot: limestone.surface.slot, materialRef: limestone.ref },
    ],
    bytes:
      positions.byteLength +
      normalBuffer.byteLength +
      uvs.byteLength +
      colorBuffer.byteLength +
      faces.byteLength,
  };
}

function emitCliff(out, level) {
  const mesh = buildCliff(level);
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const corners = mesh.indices.subarray(i, i + 3);
    const points = Array.from(corners, (id) =>
      Array.from(mesh.positions.subarray(id * 3, id * 3 + 3)),
    );
    const normal = normalize(
      cross(
        points[1].map((v, k) => v - points[0][k]),
        points[2].map((v, k) => v - points[0][k]),
      ),
    );
    const color = [0, 1, 2].map(
      (k) =>
        (mesh.colors[corners[0] * 3 + k] +
          mesh.colors[corners[1] * 3 + k] +
          mesh.colors[corners[2] * 3 + k]) /
        765,
    );
    out.addTriangle('limestone', 'palette:#ffffff', points, normal, [], color);
  }
}

export const buildSkyline = (out) => emitCliff(out, 0);
export const buildDistrict = (out) => emitCliff(out, 1);
export const buildStreet = (out) => emitCliff(out, 2);
export const buildCloseup = (out) => emitCliff(out, 3);
