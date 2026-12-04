/** The Barnes Foundation's limestone galleries, Light Box and reflecting pool. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.42 },
  lightbox: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.06,
    roughness: 0.61,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.92],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.63 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.92 },
};

const stone = ['bcae97', 'b8aa93', 'c3b7a0', 'b2a590', 'c3b69c'].map(rgb);
const seam = rgb('948b77');
const deck = rgb('a7a391');
const shade = rgb('686d65');
const grass = rgb('7d8966');
const dark = rgb('536463');
const teal = rgb('4e6966');
const pale = ['c6ccc2', 'c8ccbd', 'c2c7be', 'c6c9c2'].map(rgb);
const up = [0, 1, 0];

function face(out, slot, points, color, direction) {
  const normal = normalFor(...points.slice(0, 3));
  const reverse =
    direction && normal.reduce((sum, value, axis) => sum + value * direction[axis], 0) < 0;
  const order = reverse ? [...points].reverse() : points;
  quad(out, slot, order, reverse ? normalFor(...order.slice(0, 3)) : normal, color);
}

function cap(out, slot, ring, y, color) {
  const triangles = earcut(ring.flat(), null, 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      up,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}

function walls(out, ring, low, high, surface, colors, details, entry = undefined) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (width < 0.001) continue;
    const dir = [(b[1] - a[1]) / width, 0, (a[0] - b[0]) / width];
    const point = (f, y, offset = 0) => [
      a[0] + (b[0] - a[0]) * f + dir[0] * offset,
      y,
      a[1] + (b[1] - a[1]) * f + dir[2] * offset,
    ];
    const panel = (key, lo, hi, y0, y1, color, offset = 0) => {
      if (hi <= lo || y1 <= y0) return;
      face(
        out,
        key,
        [
          point(lo, y0, offset),
          point(hi, y0, offset),
          point(hi, y1, offset),
          point(lo, y1, offset),
        ],
        color,
        dir,
      );
    };
    const door =
      entry &&
      a[1] > 18.15 &&
      b[1] > 18.15 &&
      Math.min(a[0], b[0]) < entry.start &&
      Math.max(a[0], b[0]) > entry.end;
    if (door) {
      const ends = [entry.start, entry.end]
        .map((x) => (x - a[0]) / (b[0] - a[0]))
        .sort((x, y) => x - y);
      panel(surface, 0, ends[0], low, high, colors[0]);
      panel(surface, ends[1], 1, low, high, colors[0]);
      panel(surface, ends[0], ends[1], 7.1, high, colors[1]);
      panel('glass', ends[0], ends[1], entry.y, 7.1, dark, -0.19);
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        const offset = ends[0] + (ends[1] - ends[0]) * f;
        panel('trim', offset - 0.038 / width, offset + 0.038 / width, entry.y, 7.1, seam, -0.175);
      }
      panel('trim', ends[0], ends[1], 3.0, 3.07, seam, -0.175);
    } else {
      panel(surface, 0, 1, low, high, colors[0]);
    }
    if (!details || colors.length < 2 || width < 0.3) continue;
    const count = Math.max(1, Math.ceil(width / details.spacing));
    const rowHeight = (high - low) / details.rows;
    for (let y = 0; y < details.rows; y++) {
      for (let j = 0; j < count; j++) {
        const baseline = j / count;
        const stagger = j === 0 ? 0 : (Math.sin((j + 2 * y) * 1.7) * 0.16) / count;
        const end =
          (j + 1) / count +
          (j + 1 === count ? 0 : (Math.sin((j + 1 + 2 * y) * 1.7) * 0.16) / count);
        const lo = baseline + stagger + 0.026 / width;
        const hi = end - 0.026 / width;
        const z = low + y * rowHeight;
        if (
          door &&
          z < 7.13 &&
          Math.max(point(lo, 0)[0], point(hi, 0)[0]) >= entry.start &&
          Math.min(point(lo, 0)[0], point(hi, 0)[0]) <= entry.end
        )
          continue;
        panel(
          surface,
          lo,
          hi,
          z + 0.024,
          z + rowHeight - 0.024,
          colors[(i + j * 3 + y) % colors.length],
          0.009,
        );
      }
    }
  }
}

function gallery(out, ring, top, roof, details, entry) {
  walls(out, ring, 0, top, 'stone', stone, details, entry);
  cap(out, 'roof', ring, top, roof);
}

function lightbox(out, detail) {
  const minX = Math.max(...site.lit.map(([x]) => x)) - 85.344;
  const minZ = -9.52;
  const maxX = minX + 85.344;
  const maxZ = minZ + 13.817;
  const ring = [
    [minX, minZ],
    [maxX, minZ],
    [maxX, maxZ],
    [minX, maxZ],
  ];
  walls(out, ring, 12.61, 18.5928, 'lightbox', pale, { spacing: detail.spacing, rows: 1 });
  walls(out, ring, 12.38, 12.61, 'trim', [pale[1]]);
  cap(out, 'roof', ring, 18.5928, pale[0]);
  cap(out, 'trim', ring, 12.38, pale[2]);
}

function entryCourt(out) {
  for (const {
    lo,
    hi,
    z: [back, front],
    deck: top,
    base,
  } of site.pools) {
    box(out, 'base', [lo, base, back], [hi, top - 0.14, front], dark);
    box(
      out,
      'garden',
      [lo + 0.24, top - 0.13, back + 0.23],
      [hi - 0.24, top - 0.105, front - 0.23],
      teal,
    );
    for (const x of [lo, hi - 0.24])
      box(out, 'base', [x, top - 0.14, back], [x + 0.24, top, front], shade);
    for (const z of [back, front - 0.23])
      box(out, 'base', [lo + 0.24, top - 0.14, z], [hi - 0.24, top, z + 0.23], shade);
  }
  for (const [i, a] of site.bridge.slice(0, -1).entries()) {
    const b = site.bridge[i + 1];
    for (let j = 0; j < a.length - 1; j++) {
      face(out, 'base', [a[j], a[j + 1], b[j + 1], b[j]], deck, up);
    }
    const lower = (point) => [point[0], point[1] - 0.48, point[2]];
    for (const j of [0, a.length - 1]) {
      face(out, 'base', [a[j], b[j], lower(b[j]), lower(a[j])], deck, [j ? 1 : -1, 0, 0]);
    }
  }
}

function mapleRow(out, detail) {
  if (detail.rows < 4) return;
  for (const [i, [x, y, z]] of site.treeSites.entries()) {
    const height = 2.05 + (i % 3) * 0.18;
    beam(out, 'trim', [x, y, z], [x + 0.03, y + height + 0.7, z], 0.12, 0.12, shade);
    loft(
      out,
      'garden',
      [
        [height * 0.7, 0.54],
        [height, 0.98],
        [height + 0.54, 0.73],
        [height + 0.91, 0.16],
      ].map(([h, r]) => radialRing(y + h, r, r * 0.83, 7, [x, z])),
      rgb(['8b5556', '95604d', '975954'][i % 3]),
    );
  }
}

function build(out, detail) {
  walls(out, site.outline, site.foundationY, 0, 'base', [deck]);
  cap(out, 'base', site.outline, 0, deck);
  gallery(out, site.north, 12.89, grass, detail, site.entry);
  gallery(out, site.south, 13.93, shade, detail);
  walls(out, site.hall, 0, 12.62, 'glass', [dark], detail);
  cap(out, 'roof', site.hall, 12.62, shade);
  lightbox(out, detail);
  entryCourt(out);
  mapleRow(out, detail);
}

export const buildSkyline = (out) => build(out, { spacing: 11, rows: 1 });
export const buildDistrict = (out) => build(out, { spacing: 5.7, rows: 2 });
export const buildStreet = (out) => build(out, { spacing: 3.3, rows: 4 });
export const buildCloseup = (out) => build(out, { spacing: 1.9, rows: 6 });
