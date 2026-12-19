import { createRequire } from 'node:module';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import native from '../centre-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
  earth: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.44, metallic: 0.13 },
};

const colors = {
  concrete: rgb('c2b193'),
  fascia: rgb('d4c6a8'),
  foundation: rgb('a3957c'),
  groove: rgb('8b7f64'),
  soffit: rgb('575246'),
  sill: rgb('cdc3ab'),
  grass: rgb('8b8d59'),
  grassShade: rgb('777d4d'),
  reed: rgb('a3a373'),
  glass: rgb('54616a'),
  darkerGlass: rgb('323a3a'),
  frame: rgb('454641'),
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen-earth/package.json', import.meta.url),
);
const polygon = require('polygon-clipping');
const footprint = [[...native.outline, native.outline[0]]];
const rows = [
  { x0: -46.4, x1: -28.6, roof: 17.65, tint: 0.1, name: 'upper' },
  { x0: -28.6, x1: -8.15, roof: 14.06, tint: 0.47, name: 'ridge' },
  { x0: -8.15, x1: 12.1, roof: 10.5, tint: 0.36, name: 'middle' },
  { x0: 12.1, x1: 33.03, roof: 6.55, tint: 0.17, name: 'lower' },
];

const lowerDoor = {
  direction: 'x',
  edge: 32.7,
  min: -10.25,
  max: 8.15,
  floor: 0.19,
  head: 3.62,
  depth: 3.06,
};
const upperDoor = {
  direction: 'z',
  edge: -9.58,
  min: -45.34,
  max: -39.36,
  floor: 12.54,
  head: 15.02,
  depth: 1.12,
};
const upperView = {
  direction: 'x',
  edge: -28.6,
  min: -9.66,
  max: 3.95,
  floor: 14.2,
  head: 16.53,
  depth: 0.38,
};
const wallBottom = -2.2;

const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const mix2 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const setY = ([x, z], y) => [x, y, z];
const inBand = (a, b, entry) => {
  const axis = entry.direction === 'x' ? 0 : 1;
  const cross = 1 - axis;
  return (
    Math.abs((a[axis] + b[axis]) / 2 - entry.edge) < 0.59 &&
    Math.min(a[cross], b[cross]) < entry.max &&
    Math.max(a[cross], b[cross]) > entry.min &&
    Math.abs(a[axis] - b[axis]) < 0.075 * Math.abs(a[cross] - b[cross]) + 0.12
  );
};
function edgeQuad(out, material, a, b, low, high, color) {
  if (high - low < 0.01 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.012) return;
  quad4(out, material, setY(b, low), setY(a, low), setY(a, high), setY(b, high), color);
}
function layeredFace(out, a, b, low, high, base, lod, sectionRoof) {
  if (high - low < 0.01) return;
  const visibleY = low > wallBottom + 0.02 ? low : Math.min(high, Math.max(low, sectionRoof - 4.7));
  edgeQuad(out, 'concrete', a, b, low, visibleY, colors.foundation);
  const bands =
    lod === 0
      ? [1.07, 0.3]
      : lod === 1
        ? [2.57, 1.89, 1.14, 0.52, 0.15]
        : [3.72, 3.11, 2.57, 1.89, 1.14, 0.52, 0.15];
  const rows = [visibleY, high];
  const width = lod < 2 ? 0.096 : 0.054;
  for (const band of bands) {
    const edge = sectionRoof - band;
    if (edge > visibleY + 0.125 && edge + width < high - 0.065) rows.push(edge, edge + width);
  }
  rows.sort((a, b) => a - b);
  for (let i = 1; i < rows.length; i++) {
    const d = rows[i] - rows[i - 1];
    const color = d < 0.11 ? colors.groove : rows[i] >= sectionRoof - 0.25 ? colors.fascia : base;
    edgeQuad(out, 'concrete', a, b, rows[i - 1], rows[i], color);
  }
}
function wall(out, a, b, top, color, lod, portals) {
  const openings = portals.filter((entry) => inBand(a, b, entry));
  if (!openings.length) {
    layeredFace(out, a, b, wallBottom, top, color, lod, top);
    return;
  }
  for (const entry of openings) {
    const axis = entry.direction === 'x' ? 1 : 0;
    const start = a[axis],
      end = b[axis];
    const stops = [
      0,
      1,
      ...[entry.min, entry.max]
        .map((v) => (v - start) / (end - start))
        .filter((t) => t > 0 && t < 1),
    ].sort((a, b) => a - b);
    for (let i = 1; i < stops.length; i++) {
      const p = mix2(a, b, stops[i - 1]),
        q = mix2(a, b, stops[i]),
        s = (p[axis] + q[axis]) / 2;
      if (s > entry.min && s < entry.max) {
        layeredFace(out, p, q, wallBottom, entry.floor, colors.foundation, lod, top);
        layeredFace(out, p, q, entry.head, top, color, lod, top);
      } else {
        layeredFace(out, p, q, wallBottom, top, color, lod, top);
      }
    }
  }
}
function capsIn(caps, component, ring, y, color) {
  caps.addCap(
    component,
    'palette:#ffffff',
    ring,
    [],
    () => y,
    [0, 1, 0],
    (p) => p,
    color,
  );
}
const signed = (ring) =>
  ring.reduce((acc, [x, z], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    return acc + x * bz - bx * z;
  }, 0);
function clipped(x0, x1) {
  return polygon
    .intersection(footprint, [
      [
        [x0, -35],
        [x1, -35],
        [x1, 35],
        [x0, 35],
        [x0, -35],
      ],
    ])
    .map(([outline]) => {
      const o = outline.slice(0, -1);
      return signed(o) > 0 ? o : [...o].reverse();
    });
}
function roof(cap, out, ring, row, lod) {
  capsIn(cap, 'earth', ring, row.roof, tint(colors.grass, colors.grassShade, row.tint));
  const average = ring.reduce((sum, p) => sum.map((v, i) => v + p[i] / ring.length), [0, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (len < 0.45) continue;
    const inset = lod === 0 ? 0.1 : 0.32;
    const pa = mix2(
      a,
      average,
      inset / Math.max(1, Math.hypot(...a.map((v, j) => v - average[j]))),
    );
    const pb = mix2(
      b,
      average,
      inset / Math.max(1, Math.hypot(...b.map((v, j) => v - average[j]))),
    );
    quad4(
      out,
      'concrete',
      setY(a, row.roof + 0.025),
      setY(pa, row.roof + 0.025),
      setY(pb, row.roof + 0.025),
      setY(b, row.roof + 0.025),
      colors.sill,
    );
    if (lod > 0) edgeQuad(out, 'concrete', a, b, row.roof - 0.12, row.roof + 0.14, colors.fascia);
  }
  if (lod < 2 || row.name === 'upper') return;
  const low = Math.min(...ring.map((p) => p[1])),
    high = Math.max(...ring.map((p) => p[1]));
  for (let i = 0; i < (lod === 2 ? 35 : 112); i++) {
    const x = mix(row.x0, row.x1, (i * 0.61803398875) % 1),
      z = mix(low, high, (i * 0.34730167429) % 1);
    let inside = false;
    for (let j = 0; j < ring.length; j++) {
      const [ax, az] = ring[j],
        [bx, bz] = ring[(j + 1) % ring.length];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    }
    if (!inside) continue;
    const h = row.roof + 0.016,
      c = tint(colors.grass, colors.reed, 0.2 + 0.23 * Math.sin(i * 1.28));
    const patch = 0.23 + (i % 7) * 0.054;
    tri(
      out,
      'earth',
      [x - patch, h, z],
      [x, h + 0.011, z + patch * 0.68],
      [x + patch, h, z + patch * 0.23],
      c,
    );
  }
}
function portal(out, entry, lod) {
  const { floor, head, min, max, depth } = entry;
  const boolean = entry.direction === 'x';
  const xfront = entry === lowerDoor ? 33.025 : entry === upperView ? -28.598 : null;
  const slope = (z) => -9.62 - (z + 42) * 0.045;
  const front = (s, h) => (boolean ? [xfront, h, s] : [s, h, slope(s)]);
  const back = (s, h) => (boolean ? [xfront - depth, h, s] : [s, h, slope(s) + depth]);
  const sill = floor;
  const innerSill = sill + (entry === lowerDoor ? 0.46 : 0);
  quad4(
    out,
    'concrete',
    front(min, sill),
    back(min, innerSill),
    back(max, innerSill),
    front(max, sill),
    colors.sill,
  );
  quad4(
    out,
    'concrete',
    front(max, head),
    back(max, head),
    back(min, head),
    front(min, head),
    colors.soffit,
  );
  quad4(
    out,
    'concrete',
    front(min, sill),
    front(min, head),
    back(min, head),
    back(min, innerSill),
    colors.foundation,
  );
  quad4(
    out,
    'concrete',
    back(max, innerSill),
    back(max, head),
    front(max, head),
    front(max, sill),
    colors.foundation,
  );
  const panels =
    entry === lowerDoor ? (lod === 0 ? 3 : 7) : entry === upperView ? (lod === 0 ? 3 : 6) : 3;
  for (let i = 0; i < panels; i++) {
    const s = mix(min, max, i / panels),
      e = mix(min, max, (i + 1) / panels);
    const margin = lod === 0 ? 0.14 : 0.092;
    const color =
      entry === upperView
        ? tint(colors.glass, colors.darkerGlass, 0.13 + 0.1 * (i % 3))
        : tint(colors.darkerGlass, colors.glass, 0.12 + 0.08 * (i % 2));
    quad4(
      out,
      'glass',
      back(e - margin, innerSill + 0.13),
      back(s + margin, innerSill + 0.13),
      back(s + margin, head - 0.12),
      back(e - margin, head - 0.12),
      color,
    );
    if (lod === 0) continue;
    quad4(
      out,
      'glass',
      back(s - margin, innerSill + 0.09),
      back(s + margin, innerSill + 0.09),
      back(s + margin, head - 0.08),
      back(s - margin, head - 0.08),
      colors.frame,
    );
  }
}
function cheek(out, outer, inner, z0, z1, y0, y1, tintColor, lod) {
  const l = [outer, y0, z0],
    r = [outer, y0, z1],
    tr = [outer - 0.36, y1, z1 - 0.18],
    tl = [outer - 0.36, y1, z0 + 0.18];
  quad4(out, 'concrete', r, l, tl, tr, tintColor);
  quad4(out, 'concrete', [inner, y0, z0], l, tl, [inner, y1, z0 + 0.18], colors.foundation);
  quad4(out, 'concrete', r, [inner, y0, z1], [inner, y1, z1 - 0.18], tr, colors.concrete);
  quad4(out, 'concrete', tl, [inner, y1, z0 + 0.18], [inner, y1, z1 - 0.18], tr, colors.sill);
  if (lod === 0) return;
  for (let y = y0 + 0.8; y < y1 - 0.17; y += 0.71) {
    const q = (y - y0) / (y1 - y0),
      x = outer - 0.36 * q + 0.006;
    quad4(
      out,
      'concrete',
      [x, y, z1 - 0.18 * q],
      [x, y, z0 + 0.18 * q],
      [x - 0.017, y + 0.036, z0 + 0.18 * q],
      [x - 0.017, y + 0.036, z1 - 0.18 * q],
      colors.groove,
    );
  }
}
function accent(out, lod) {
  // The public plaza photo shows blocky sloping cheek walls either side of the recessed entry.
  // Keep the centre clear of the mapped approach, with all detail inside the local apron.
  for (const sign of [-1, 1]) {
    for (let j = 0; j < (lod === 0 ? 1 : 2); j++) {
      const mid = sign * (11.52 + j * 2.21);
      cheek(
        out,
        34.38 - 0.22 * j,
        32.2,
        mid - 0.96,
        mid + 0.96,
        -1.83,
        5.73 - 0.91 * j,
        colors.fascia,
        lod,
      );
    }
    if (lod >= 2) {
      const mid = sign * 12.48;
      cheek(out, 34.6, 33.11, mid - 1.21, mid + 1.21, -1.57, 1.1, colors.concrete, lod);
    }
  }
}
function build(out, lod) {
  const cap = withFootprintCaps(out);
  for (const row of rows) {
    const portals =
      row.name === 'lower' ? [lowerDoor] : row.name === 'upper' ? [upperDoor, upperView] : [];
    for (const ring of clipped(row.x0, row.x1)) {
      const base = tint(colors.concrete, colors.fascia, row.tint * 0.26);
      for (let i = 0; i < ring.length; i++)
        wall(out, ring[i], ring[(i + 1) % ring.length], row.roof, base, lod, portals);
      roof(cap, out, ring, row, lod);
    }
  }
  for (const entry of [lowerDoor, upperDoor, upperView]) portal(out, entry, lod);
  accent(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth'], grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth'], grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth'], grade: -3 });
export const buildMaster = buildCloseup;
