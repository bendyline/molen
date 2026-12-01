/** Exact City Hall perimeter around an open courtyard, with the original facade study. */
import { readFileSync } from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.69 },
  trim: { slot: 'trim', graph: 'concrete_panel', roughness: 0.78 },
  dark: {
    slot: 'trim',
    localRef: 'palette:#737077',
    name: 'Set-back arcade and roof shadows',
    roughness: 0.76,
  },
};
const wall = rgb('cfccd6'),
  ivory = rgb('e0dce6'),
  roof = rgb('aaa7b4');
const dark = rgb('6c6a75'),
  violet = rgb('806b8b'),
  base = rgb('a7a3ae');

function ring(x, y, z, rx, rz) {
  return [
    [x - rx, y, z - rz],
    [x - rx, y, z + rz],
    [x + rx, y, z + rz],
    [x + rx, y, z - rz],
  ];
}
function pyatthat(out, x, z, y, rx, rz, levels, rise, detail) {
  box(
    out,
    'wall',
    [x - rx * 0.98, y - 1.15, z - rz * 0.98],
    [x + rx * 0.98, y, z + rz * 0.98],
    wall,
  );
  const rings = [];
  for (let i = 0; i < levels; i++) {
    const taper = Math.pow(0.74, i);
    const h = y + i * rise;
    rings.push(ring(x, h, z, rx * taper, rz * taper));
    rings.push(ring(x, h + rise * 0.15, z, rx * taper, rz * taper));
    if (detail) rings.push(ring(x, h + rise * 0.67, z, rx * taper * 0.73, rz * taper * 0.73));
    rings.push(ring(x, h + rise * 0.83, z, rx * taper * 0.63, rz * taper * 0.63));
  }
  const top = y + levels * rise;
  rings.push(ring(x, top - 0.35, z, 0.17, 0.17));
  loft(out, 'roof', rings, roof);
  loft(out, 'trim', [ring(x, top - 0.35, z, 0.27, 0.27), ring(x, top, z, 0.045, 0.045)], ivory);
  if (detail > 1) {
    for (let i = 0; i < levels - 1; i++) {
      const taper = Math.pow(0.74, i),
        h = y + i * rise;
      for (const s of [-1, 1]) {
        for (const t of [-1, 1]) {
          beam(
            out,
            'trim',
            [x + s * rx * taper, h + 0.12, z + t * rz * taper],
            [x + s * rx * taper * 1.02, h + 0.49, z + t * rz * taper * 1.02],
            0.16,
            0.16,
            ivory,
          );
        }
      }
    }
  }
}
function frontFace(out, x, z, y, width, height, detail, depth = 0) {
  const r = width / 2;
  const steps = [3, 5, 7, 9][detail];
  const shoulder = y + height - 0.83;
  const at = (t, radius, rise, z0) => [x + Math.cos(t) * radius, shoulder + Math.sin(t) * rise, z0];
  const points = [
    [x - r, y, z - depth],
    [x + r, y, z - depth],
    [x + r, shoulder, z - depth],
  ];
  for (let i = 1; i <= steps; i++) points.push(at((Math.PI * i) / steps, r, 0.83, z - depth));
  out.addConvexPolygon('dark', 'palette:#ffffff', points, [0, 0, 1], (p) => [p[0], p[1]], dark);
  if (!detail) return;
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps,
      b = (Math.PI * (i + 1)) / steps;
    const innerA = at(a, r, 0.83, z + 0.014),
      innerB = at(b, r, 0.83, z + 0.014);
    const outerA = at(a, r + 0.19, 1.02, z + 0.014),
      outerB = at(b, r + 0.19, 1.02, z + 0.014);
    const p = [innerA, outerA, outerB, innerB];
    quad(out, 'trim', p, normalFor(p[0], p[1], p[2]), ivory);
  }
  for (const sign of [-1, 1])
    box(
      out,
      'trim',
      [x + sign * r - 0.085, y, z - 0.1],
      [x + sign * r + 0.085, shoulder, z + 0.075],
      ivory,
    );
}
function entry(out, detail) {
  box(out, 'wall', [-9.5, 0.14, 23], [9.5, 18.21, 32.25], wall);
  box(out, 'trim', [-10.0, 7.93, 31.07], [10, 8.44, 33.4], ivory);
  box(out, 'trim', [-10, 17.8, 22.4], [10, 18.6, 33.2], ivory);
  frontFace(out, 0, 32.31, 0.68, 6.65, 5.8, detail);
  frontFace(out, 0, 32.31, 9.1, 5.1, 5.5, detail);
  box(out, 'wall', [-7.65, -0.32, 31.8], [7.65, 0.45, 34.1], base);
  if (detail) {
    for (const sign of [-1, 1]) {
      const pts = [
        [sign * 5.16, 0.57, 33.02],
        [sign * 5.79, 1.05, 33.19],
        [sign * 6.1, 2.38, 33.14],
        [sign * 5.68, 3.02, 33.08],
        [sign * 5.12, 3.27, 33.03],
      ];
      for (let i = 1; i < pts.length; i++)
        beam(out, 'trim', pts[i - 1], pts[i], 0.45, 0.33, violet);
      if (detail > 1) {
        for (let i = 0; i < 5; i++) {
          const x = sign * (6.1 + i * 0.3);
          box(out, 'trim', [x - 0.085, 3.65, 32.24], [x + 0.085, 4.29 + 0.14 * i, 32.35], violet);
        }
      }
    }
  }
  pyatthat(out, 0, 25.8, 18.55, 6, 6, 5, 2.89, detail);
}
const fit = JSON.parse(readFileSync(new URL('./fit-plan.json', import.meta.url), 'utf8'));

function quadFace(out, slot, vertices, color) {
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
}

function wallRun(out, ring, high, color, cap) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const lowA = [a[0], cap ? cap[0] : a[1], a[2]],
      lowB = [b[0], cap ? cap[0] : b[1], b[2]];
    const highA = [a[0], high, a[2]],
      highB = [b[0], high, b[2]];
    quadFace(out, cap ? 'trim' : 'wall', [lowB, lowA, highA, highB], color);
  }
}

function shell(out, detail) {
  const edges = [fit.outer, fit.court];
  const points = edges.flat();
  const triangles = earcut(points.flat(), [fit.outer.length], 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const vertices = triangles.slice(i, i + 3).map((j) => [points[j][0], 15.13, points[j][1]]);
    if (normalFor(...vertices)[1] < 0) vertices.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      vertices,
      [0, 1, 0],
      [
        [0, 0],
        [0, 1],
        [1, 0],
      ],
      roof,
    );
  }
  for (const [index, ring] of edges.entries()) {
    const [exterior, interior] = [fit.exteriorFooting, fit.courtyardFooting];
    const exact = index === 0 ? exterior : interior;
    let footing = exact;
    if (detail === 0) {
      const corners = new Set(ring.map(([x, z]) => x + '/' + z));
      footing = exact.filter(([x, , z], i) => i % 4 === 0 || corners.has(x + '/' + z));
    }
    wallRun(out, footing, 14.35, index === 0 ? wall : rgb('bfbdc6'));
    wallRun(
      out,
      ring.map(([x, z]) => [x, 0, z]),
      15.13,
      ivory,
      [14.35],
    );
  }
}

/** Rotate a plain facade into one surveyed wall plane, retaining the source detail helpers. */
function faceFrame(out, place, direction) {
  const [tx, tz] = direction,
    [x0, z0] = place;
  const point = ([x, y, z]) => [x0 + tx * x - tz * z, y, z0 + tz * x + tx * z];
  const normal = ([x, y, z]) => [tx * x - tz * z, y, tz * x + tx * z];
  return {
    addQuad: (slot, ref, p, n, uv, color) =>
      out.addQuad(slot, ref, p.map(point), normal(n), uv, color),
    addTriangle: (slot, ref, p, n, uv, color) =>
      out.addTriangle(slot, ref, p.map(point), normal(n), uv, color),
    addConvexPolygon: (slot, ref, p, n, uv, color) =>
      out.addConvexPolygon(slot, ref, p.map(point), normal(n), uv, color),
  };
}

function arcades(out, edges, detail, inner = false) {
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i],
      b = edges[(i + 1) % edges.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (length < 11 || (!inner && i === 6) || (detail === 0 && ![2, 10].includes(i))) continue;
    const frame = faceFrame(out, b, [-dx / length, -dz / length]);
    const n = Math.ceil(length / (inner ? 6.9 : detail === 0 ? 11.8 : 5.4));
    const gap = (length - 1.5) / n;
    if (detail > 0) {
      for (const y of [4.98, 9.72, 14.03])
        box(frame, 'trim', [0.05, y, -0.2], [length - 0.05, y + 0.22, 0.26], ivory);
    }
    for (let j = 0; j < n; j++) {
      const x = 0.75 + (j + 0.5) * gap;
      for (const [level, y] of (detail === 0 ? [5.61] : [1.12, 5.61, 10.15]).entries())
        frontFace(
          frame,
          x,
          0.056,
          y,
          gap * 0.66,
          level === 2 ? 3.18 : 3.31,
          Math.max(0, detail - 1),
        );
    }
  }
}
function publicSteps(out, detail) {
  const middle = fit.entryApproach[1];
  const low = middle[1] - 0.12;
  const num = detail === 0 ? 1 : 7;
  for (let i = 0; i < num; i++) {
    const a = i / num,
      b = (i + 1) / num;
    const z = 42.58 + 2.12 * a;
    const last = 42.58 + 2.12 * b;
    const y = 0.38 + (low - 0.38) * a;
    box(out, 'trim', [-1.8, low - 0.15, z], [15.16, y, last], base);
  }
}

function civic(out, detail) {
  shell(out, detail);
  arcades(out, fit.outer, detail);
  if (detail > 1) arcades(out, fit.court, 1, true);
  box(out, 'wall', [-49.7, 14.99, 18.75], [-37.1, 17.85, 29.25], ivory);
  box(out, 'wall', [42.2, 14.99, 21.84], [55.2, 17.85, 32.56], ivory);
  pyatthat(out, -43.4, 24.0, 17.85, 6.68, 5.42, 4, 2.44, detail);
  pyatthat(out, 48.7, 27.2, 17.85, 6.7, 5.56, 4, 2.44, detail);
  pyatthat(out, -48.0, -32.7, 15.35, 4.52, 5.12, 3, 1.96, detail);
  pyatthat(out, 49.2, -32.6, 15.35, 4.52, 5.12, 3, 1.96, detail);
  const front = faceFrame(out, [6.68, 10.58], [1, 0]);
  entry(front, detail);
  publicSteps(out, detail);
}
export const buildSkyline = (out) => civic(out, 0);
export const buildDistrict = (out) => civic(out, 1);
export const buildStreet = (out) => civic(out, 2);
export const buildCloseup = (out) => civic(out, 3);
