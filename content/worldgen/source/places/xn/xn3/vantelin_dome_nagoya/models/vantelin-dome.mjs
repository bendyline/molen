import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Concentric layered stadium with a faceted spherical roof and circular glazed rooflight. */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import siteReference from '../site-reference.json' with { type: 'json' };
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0.07 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.16 },
};
const tau = 2 * Math.PI;
const wall = [0.659, 0.675, 0.623];
const pale = [0.781, 0.797, 0.744];
const lines = [0.129, 0.156, 0.19];
const silver = [0.585, 0.63, 0.652];
const glass = [0.405, 0.556, 0.571];
const dark = [0.08, 0.104, 0.132];
const tint = (color, m) => color.map((v) => v * m);
const { center, deck, gate, contactY } = siteReference.site;
const polar = (r, y, a) => [center[0] + r * Math.sin(a), y, center[1] + r * Math.cos(a)];
export const deckOutline = deck.outer.map(([x, , z]) => [x, z]);
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function band(out, n, lo, hi, slot, color) {
  const [r0, y0] = lo,
    [r1, y1] = hi;
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    face(
      out,
      slot,
      [polar(r0, y0, a), polar(r0, y0, b), polar(r1, y1, b), polar(r1, y1, a)],
      color,
    );
  }
}

function concourses(out, tier) {
  const n = tier === 'skyline' ? 24 : tier === 'district' ? 48 : 72;
  const rings = [
    [103.8, contactY, 'base', wall],
    [103.8, 0, 'base', wall],
    [106.0, 5.08, 'base', wall],
    [115, 5.58, 'base', pale],
    [115, 6.51, 'metal', pale],
    [108, 7.1, 'base', wall],
    [105.7, 15.7, 'glass', dark],
    [111.3, 16.25, 'base', pale],
    [111.3, 17.32, 'metal', pale],
    [106.6, 18.11, 'base', wall],
    [104.6, 25.9, 'glass', dark],
    [107.8, 30.46, 'metal', silver],
    [115, 31.31, 'metal', pale],
    [115, 32.89, 'metal', pale],
    [91.8, roofHeight(91.8), 'roof', silver],
  ];
  for (let j = 1; j < rings.length; j++) {
    const ring = rings[j];
    band(out, n, rings[j - 1], ring, ring[2], ring[3]);
  }
  const gates = tier === 'skyline' ? 8 : tier === 'district' ? 24 : 48;
  for (let i = 0; i < gates; i++) {
    // Offset the structural bays so the west entrance opens between piers.
    const m = gate.angle + ((i + 0.5) * tau) / gates;
    if (tier === 'master') {
      const next = m + tau / gates;
      beam(out, 'base', polar(113.4, 6.31, m), polar(114.8, 31.5, m), 1.09, 1.22, pale);
      beam(out, 'metal', polar(114.23, 16.11, m), polar(114.54, 27.46, next), 0.47, 0.52, silver);
      beam(out, 'metal', polar(114.47, 27.27, m), polar(114.47, 27.27, next), 0.65, 0.99, pale);
      beam(out, 'metal', polar(113.95, 16.11, m), polar(113.95, 16.11, next), 0.81, 0.94, wall);
    } else if (tier === 'district') {
      beam(out, 'base', polar(113.4, 6.31, m), polar(114.8, 31.5, m), 1.32, 1.43, pale);
    }
    for (const [lo, hi, r] of [
      [7.02, 15.96, 108.17],
      [17.26, 26.96, 106.92],
    ]) {
      const a = m - 0.0055,
        b = m + 0.0055;
      face(
        out,
        'base',
        [polar(r, lo, a), polar(r, lo, b), polar(r - 2.03, hi, b), polar(r - 2.03, hi, a)],
        pale,
      );
    }
  }
}

const radius = 144.3;
const roofHeight = (r) => 66.9 - Math.max(0, radius - Math.sqrt(radius * radius - r * r));
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];

function facet(out, points, color, slot, detailed) {
  const [a, b, c] = points;
  const normal = normalFor(a, b, c);
  out.addTriangle(
    detailed ? 'metal' : slot,
    'palette:#ffffff',
    points,
    normal,
    uv,
    detailed ? lines : color,
  );
  if (!detailed) return;
  const middle = a.map((v, j) => (v + b[j] + c[j]) / 3);
  const inset = points.map((p) =>
    p.map((v, j) => middle[j] + (v - middle[j]) * 0.947 + (j === 1 ? 0.014 : 0)),
  );
  out.addTriangle(slot, 'palette:#ffffff', inset, normal, uv, color);
}

function dome(out, tier) {
  const levels = tier === 'skyline' ? 4 : tier === 'district' ? 8 : 12;
  const glassRows = Math.round(levels * 0.44);
  const radial = (row) =>
    row <= glassRows
      ? (39.9 * row) / glassRows
      : 39.9 + (51.9 * (row - glassRows)) / (levels - glassRows);
  const point = (sector, row, index) => {
    const r = radial(row);
    const a = ((sector + (row === 0 ? 0 : index / row)) * tau) / 6;
    return polar(r, roofHeight(r), a);
  };
  const detailed = tier !== 'skyline';
  for (let sector = 0; sector < 6; sector++) {
    for (let row = 1; row <= levels; row++) {
      const slot = row <= glassRows ? 'glass' : 'roof';
      const paint = slot === 'glass' ? glass : silver;
      for (let i = 0; i < row; i++) {
        const a = point(sector, row - 1, i),
          b = point(sector, row, i),
          c = point(sector, row, i + 1);
        const color = tint(paint, 0.91 + 0.025 * ((i * 3 + row * 5 + sector) % 7));
        facet(out, [a, b, c], color, slot, detailed);
        if (i === row - 1) continue;
        facet(out, [a, c, point(sector, row - 1, i + 1)], tint(color, 0.974), slot, detailed);
      }
    }
  }
}

function platform(out, tier) {
  const low = tier === 'skyline';
  const thickness = deck.girder;
  const lower = ([x, y, z]) => [x, y - thickness, z];
  const areas = low ? [deck.simple] : deck.slabs;
  for (const { positions, triangles } of areas) {
    for (const indices of triangles) {
      const [a, b, c] = indices.map((i) => positions[i].map(Math.fround));
      const sign = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      if (Math.abs(sign) < 0.00002) continue;
      const ring = sign > 0 ? [a, b, c] : [a, c, b];
      out.addTriangle('base', 'palette:#ffffff', ring, normalFor(...ring), uv, pale);
      if (!low) {
        const floor = ring.slice().reverse().map(lower);
        out.addTriangle('base', 'palette:#ffffff', floor, normalFor(...floor), uv, wall);
      }
    }
  }
  const list = low ? [deck.outer] : areas.map((area) => area.positions);
  const edges = new Map();
  for (const positions of list) {
    const negative =
      positions.reduce(
        (sum, p, i) =>
          sum +
          p[0] * positions[(i + 1) % positions.length][2] -
          p[2] * positions[(i + 1) % positions.length][0],
        0,
      ) < 0;
    const ring = negative ? positions : positions.slice().reverse();
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const key = [a[0] + '/' + a[2], b[0] + '/' + b[2]].sort().join(':');
      if (edges.has(key)) edges.delete(key);
      else edges.set(key, [a, b]);
    }
  }
  for (const [a, b] of edges.values()) {
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.000025) continue;
    face(out, 'base', [lower(a), lower(b), b, a], wall);
  }
  if (!low) {
    for (const {
      point: [x, z],
      top,
      foot,
    } of deck.supports)
      tube(out, 'base', [x, foot, z], [x, top, z], 0.76, pale, tier === 'district' ? 6 : 9);
  }
}
function westGate(out, tier) {
  const { angle, grade } = gate;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const panel = (u, y, r) => [center[0] + r * sin + u * cos, y, center[1] + r * cos - u * sin];
  const landing = [
    panel(-5.5, grade, 108.5),
    panel(5.5, grade, 108.5),
    panel(5.5, grade, 113.34),
    panel(-5.5, grade, 113.34),
  ];
  face(out, 'base', landing.slice().reverse(), pale);
  const skirt = (p) => [p[0], p[1] - 0.55, p[2]];
  face(out, 'base', [skirt(landing[3]), skirt(landing[2]), landing[2], landing[3]], wall);
  face(
    out,
    'glass',
    [
      panel(-4.6, grade + 0.05, 108.86),
      panel(4.6, grade + 0.05, 108.86),
      panel(4.6, grade + 3.36, 108.93),
      panel(-4.6, grade + 3.36, 108.93),
    ],
    dark,
  );
  if (tier !== 'skyline') {
    for (const u of [-4.35, -2.17, 0, 2.17, 4.35])
      face(
        out,
        'metal',
        [
          panel(u - 0.085, grade + 0.06, 109.0),
          panel(u + 0.085, grade + 0.06, 109.0),
          panel(u + 0.085, grade + 3.39, 109.0),
          panel(u - 0.085, grade + 3.39, 109.0),
        ],
        silver,
      );
    face(
      out,
      'metal',
      [
        panel(-4.76, grade + 3.4, 109.05),
        panel(4.76, grade + 3.4, 109.05),
        panel(4.76, grade + 3.76, 109.09),
        panel(-4.76, grade + 3.76, 109.09),
      ],
      glass,
    );
  }
}
function stadium(out, tier) {
  concourses(out, tier);
  platform(out, tier);
  westGate(out, tier);
  dome(out, tier);
}
export const { buildMaster, buildDistrict, buildSkyline } = outwardLevels({
buildMaster: (out) => stadium(out, 'master'),
buildDistrict: (out) => stadium(out, 'district'),
buildSkyline: (out) => stadium(out, 'skyline'),
});
