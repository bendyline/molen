import { readFileSync } from 'node:fs';
import {
  fieldLayout as outerLayout,
  surfaces,
  terrainSampler,
} from '../../../../../../../../packages/worldgen/scripts/hop-trellis-geometry.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  closed,
  mix,
  pairs,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const ground = terrainSampler(
  site.terrain,
  readFileSync(new URL('../terrain-review.height.png', import.meta.url)),
);
const wood = rgb('746955'),
  concrete = rgb('a5a49a'),
  galvanized = rgb('8599a3');
const detail = [
  { supportRows: 15, supportSpan: 4, wire: 0 },
  { supportRows: 9, supportSpan: 2, wire: 0.048 },
  { supportRows: 4, supportSpan: 1, wire: 0.034 },
  { supportRows: 4, supportSpan: 1, wire: 0.022 },
];
// Half-open crossings pair consistently when a row passes through a polygon vertex.
function intervals(ring, u, inset) {
  const crossings = pairs(closed(ring))
    .filter(([[left], [right]]) => left <= u !== right <= u)
    .map(([[a, v], [b, w]]) => mix(v, w, (u - a) / (b - a)))
    .sort((a, b) => a - b);
  return crossings.flatMap((v, index) => {
    const w = crossings[index + 1];
    return index % 2 === 0 && w - v > 2 * inset + 4 ? [[v + inset, w - inset]] : [];
  });
}

// Keep the mapped building enclave empty, including transverse wires and braces.
function subtract(spans, cuts) {
  return cuts.reduce(
    (runs, [l, h]) =>
      runs.flatMap(([a, b]) =>
        h <= a || l >= b
          ? [[a, b]]
          : [
              [a, Math.min(b, l)],
              [Math.max(a, h), b],
            ].filter(([v, w]) => w - v > 3),
      ),
    spans,
  );
}
function allowed(ring, holes, u, inset) {
  const cuts = holes.flatMap((h) => intervals(h, u, -2.5));
  return subtract(intervals(ring, u, inset), cuts);
}
export function fieldLayout(field) {
  const layout = outerLayout(field),
    angle = (field.trainingAngle * Math.PI) / 180,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const holes = field.holes.map((r) => r.map(([x, z]) => [c * x - s * z, s * x + c * z]));
  layout.rows = layout.rows.flatMap((row) => {
    const cuts = [row.u - 1.1, row.u, row.u + 1.1].flatMap((u) =>
      holes.flatMap((h) => intervals(h, u, -2.5)),
    );
    return subtract([[row.v, row.w]], cuts).map(([v, w]) => ({ ...row, v, w }));
  });
  layout.transposedHoles = holes.map((r) => r.map(([u, v]) => [v, u]));
  return layout;
}
function point(layout, ground, u, v, y) {
  const groundPoint = layout.world(u, v);
  return [groundPoint[0], ground(groundPoint) + y, groundPoint[1]];
}

function vineWire(out, layout, stations, { u, v, w }, radius) {
  const points = stations.flatMap(({ at, locs, top }) => {
    if (at < v || at > w || u < locs[0] || u > locs.at(-1)) return [];
    const i = locs.findIndex((offset) => offset >= u);
    if (locs[i] === u) return [top[i]];
    const [x, z] = layout.world(u, at);
    return [[x, mix(top[i - 1][1], top[i][1], (u - locs[i - 1]) / (locs[i] - locs[i - 1])), z]];
  });
  if (points.length > 1) tubePath(out, 'wire', points, radius, galvanized, 3);
}

function supportGrid(out, layout, ground, field, options, height, span) {
  const rows = layout.rows.filter((_, i) => i % options.supportRows === 0);
  const first = Math.min(...layout.rows.map(({ v }) => v));
  const last = Math.max(...layout.rows.map(({ w }) => w));
  const pitch = span * options.supportSpan;
  const stations = [];
  for (let v = first + pitch / 2; v < last - 1; v += pitch) {
    for (const [a, b] of allowed(layout.transposed, layout.transposedHoles, v, 1.25)) {
      const posts = rows.filter((r) => r.u > a && r.u < b && v >= r.v && v <= r.w);
      const locs = [...new Set(posts.map(({ u }) => u))];
      // The cables and their perimeter braces share the same stack of supports.
      if (!locs.length) continue;
      const top = locs.map((u) => point(layout, ground, u, v, height));
      for (const [i, u] of locs.entries()) {
        const stone = field.canopy === 'bare' || i % 5 === 4;
        const base = point(layout, ground, u, v, -0.18);
        tube(
          out,
          stone ? 'concrete' : 'post',
          base,
          top[i],
          stone ? 0.12 : 0.11,
          stone ? concrete : wood,
          3,
        );
      }
      if (!options.wire || locs.length < 2) continue;
      stations.push({ at: v, locs, top });
      // Each span follows its pole tops. A short brace stands inside each headland.
      for (const [left, right] of pairs(top))
        tube(out, 'wire', left, right, options.wire, galvanized, 3);
      for (const [i, end] of [
        [0, a],
        [locs.length - 1, b],
      ]) {
        const u = locs[i];
        const lean = Math.sign(end - u) * Math.min(2.5, Math.abs(end - u) * 0.66);
        if (Math.abs(lean) > 0.45)
          tube(out, 'post', point(layout, ground, u + lean, v, -0.1), top[i], 0.065, wood, 3);
      }
    }
  }
  return stations;
}

function build(out, level) {
  const options = detail[level];
  for (const field of site.fields) {
    const layout = fieldLayout(field),
      stations = supportGrid(
        out,
        layout,
        ground,
        field,
        options,
        site.supportHeight,
        site.firstSupportInterval,
      );
    const stride = level < 3 ? 3 : 1;
    for (const [i, row] of layout.rows.entries())
      if (options.wire && i % stride === 0) vineWire(out, layout, stations, row, options.wire);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
