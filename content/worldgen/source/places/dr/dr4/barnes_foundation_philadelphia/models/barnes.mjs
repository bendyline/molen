/**
 * The Barnes Foundation: two limestone galleries with a long translucent Light Box between them.
 *
 * Frame: +Z is the entrance front (north-east), +X runs to the cantilevered north-west end of the
 * Light Box. Outlines are the mapped ones. Heights: 18.59 m to the top of the box is published; the
 * box's own height (10.4 m), its rise above the galleries (7.2 m) and the three stone tiers were read
 * from open photographs with the camera fitted to the mapped plan. y = 0 is the gallery floor.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', metallic: 0, roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.42 },
  lightbox: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.02, roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.63 },
  bed: { slot: 'foundation', graph: 'gravel', metallic: 0, roughness: 0.8 },
};

const STONE = ['c9c2b2', 'c1b9a7', 'cfc9ba', 'bdb5a4', 'c8bea6'].map(rgb);
const JOINT = rgb('57544c');
const COPING = rgb('b4ae9f');
const PLINTH = rgb('9c978b');
const GRASS = rgb('7d8966');
const ROOF = rgb('74786f');
const PANE = rgb('2b353a');
const BRONZE = rgb('7d5a3a');
const SOFFIT = rgb('b3a78f');
const LIGHT = ['ccd9d8', 'd4e0de', 'c6d4d4', 'd9e4e1'].map(rgb);
const LIGHT_JOINT = rgb('8b9a9b');
const PEBBLE = rgb('7d868b');
const RIM = rgb('918d83');
/** Three tiers of stone panels over a low plinth, 0.2 to 11.36 m. */
const LOW = 0.2,
  TIER = 3.72,
  TOP = LOW + 3 * TIER;
const BOX = { low: 8.2, high: 18.5928, length: 85.344, z: [-9.45, 4.367] };
/** Panel widths along a tier, read on the entrance front; every wall and tier starts elsewhere in the list. */
const WIDTHS = [3.6, 3.2, 1.7, 4.6, 3.9, 4.2, 2.8];
const NORTH = [
  [-45.744832, 18.175786],
  [-45.733531, -13.71458],
  [-32.617318, -13.862675],
  [-32.602449, 4.430318],
  [42.344878, 4.578413],
  [42.318709, 18.175786],
];
const SOUTH = site.south.filter((_, i) => i !== 2);
const ENTRY = { lo: -20.75, hi: -16.35, top: LOW + 2 * TIER };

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

/** A wall from a to b in its own frame: s metres along it, height y, and offset d outwards. */
function wall(out, a, b) {
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / width, (b[1] - a[1]) / width];
  const dir = [along[1], 0, -along[0]];
  const at = (s, y, d) => [
    a[0] + along[0] * s + dir[0] * d,
    y,
    a[1] + along[1] * s + dir[2] * d,
  ];
  const panel = (slot, s0, s1, y0, y1, color, d = 0) => {
    if (s1 - s0 < 0.01 || y1 - y0 < 0.01) return;
    face(out, slot, [at(s0, y0, d), at(s1, y0, d), at(s1, y1, d), at(s0, y1, d)], color, dir);
  };
  return { width, at, panel, dir };
}

/** Joint positions of one tier, scaled so that the last panel ends at the corner. */
function joints(width, start, stretch) {
  const stops = [0];
  for (let i = start; stops.at(-1) < width - 0.8 * stretch; i++)
    stops.push(stops.at(-1) + WIDTHS[i % WIDTHS.length] * stretch);
  return stops.map((s) => (s * width) / stops.at(-1));
}

function stoneWall(out, a, b, index, level, gap) {
  const w = wall(out, a, b);
  const open = gap ? [a[0] - ENTRY.hi, a[0] - ENTRY.lo] : undefined;
  const plain = (slot, y0, y1, color, d) => {
    if (open && y0 < ENTRY.top - 0.01) {
      w.panel(slot, 0, open[0], y0, y1, color, d);
      w.panel(slot, open[1], w.width, y0, y1, color, d);
    } else w.panel(slot, 0, w.width, y0, y1, color, d);
  };
  const fine = level > 1;
  plain('stone', 0, ENTRY.top, fine ? JOINT : STONE[0], 0);
  plain('stone', ENTRY.top, TOP, fine ? JOINT : STONE[0], 0);
  plain('base', 0, LOW - 0.05, PLINTH, 0.05);
  if (level) w.panel('trim', 0, w.width, TOP - 0.13, TOP, COPING, 0.1);
  for (let row = 0; row < 3; row++) {
    const y0 = LOW + row * TIER,
      y1 = y0 + TIER;
    const stops = joints(w.width, index * 2 + row * 3, level ? 1 : 2.3);
    if (!fine) {
      const half = level ? 0.12 : 0.2;
      if (row) plain('trim', y0 - half * 0.6, y0 + half * 0.6, JOINT, 0.05);
      for (const s of stops.slice(1, -1))
        if (!(open && row < 2 && s > open[0] - half && s < open[1] + half))
          w.panel('trim', s - half, s + half, y0, y1, JOINT, 0.09);
      continue;
    }
    for (let i = 1; i < stops.length; i++) {
      let runs = [[stops[i - 1] + (i > 1 ? 0.08 : 0), stops[i] - (i + 1 < stops.length ? 0.08 : 0)]];
      if (open && row < 2)
        runs = runs.flatMap(([s, t]) => [
          [s, Math.min(t, open[0])],
          [Math.max(s, open[1]), t],
        ]);
      for (const [s, t] of runs) {
        if (t - s < 0.05) continue;
        const columns = level > 2 ? Math.max(1, Math.round((t - s) / 1.35)) : 1;
        const courses = level > 2 ? 2 : 1;
        for (let c = 0; c < columns; c++)
          for (let k = 0; k < courses; k++) {
            const y = (v) => y0 + 0.045 + ((TIER - 0.09) * v) / courses;
            w.panel(
              'stone',
              s + ((t - s) * c) / columns,
              s + ((t - s) * (c + 1)) / columns,
              y(k),
              row === 2 && k + 1 === courses ? TOP - 0.13 : y(k + 1),
              STONE[(index + i * 3 + row * 2 + c * 2 + k * 3 + ((i * c) % 2)) % STONE.length],
              0.05,
            );
          }
      }
    }
  }
  return w;
}

/** A window laid on the stone: bronze frame, dark panes, mullions. */
function windowOn(w, s0, s1, y0, y1, columns, rows, level) {
  if (!level) return;
  w.panel('trim', s0, s1, y0, y1, BRONZE, 0.09);
  const bar = 0.11;
  for (let c = 0; c < columns; c++)
    for (let r = 0; r < rows; r++) {
      const u = (s1 - s0 - bar) / columns,
        v = (y1 - y0 - bar) / rows;
      w.panel(
        'glass',
        s0 + bar + u * c,
        s0 + u * (c + 1),
        y0 + bar + v * r,
        y0 + v * (r + 1),
        PANE,
        0.13,
      );
    }
}

function entrance(out, w, a, level) {
  const s0 = a[0] - ENTRY.hi,
    s1 = a[0] - ENTRY.lo,
    depth = -1.1;
  const side = (s, sign) =>
    face(
      out,
      'trim',
      [w.at(s, 0, 0.05), w.at(s, 0, depth), w.at(s, ENTRY.top, depth), w.at(s, ENTRY.top, 0.05)],
      BRONZE,
      [sign * (w.at(1, 0, 0)[0] - w.at(0, 0, 0)[0]), 0, 0],
    );
  side(s0, 1);
  side(s1, -1);
  face(
    out,
    'trim',
    [w.at(s0, ENTRY.top, 0.05), w.at(s1, ENTRY.top, 0.05), w.at(s1, ENTRY.top, depth), w.at(s0, ENTRY.top, depth)],
    BRONZE,
    [0, -1, 0],
  );
  w.panel('trim', s0, s1, 0, ENTRY.top, BRONZE, depth);
  const columns = level > 1 ? 4 : 1,
    u = (s1 - s0 - 0.12) / columns;
  for (let c = 0; c < columns; c++)
    for (const [y0, y1] of [
      [0.12, 2.9],
      [3.05, ENTRY.top - 0.15],
    ])
      w.panel('glass', s0 + 0.12 + u * c, s0 + u * (c + 1), y0, y1, PANE, depth + 0.06);
}

function gallery(out, ring, offset, roof, level) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const north = ring === NORTH;
    const front = north && i === ring.length - 1;
    const w = stoneWall(out, a, b, offset + i, level, front);
    if (front) {
      entrance(out, w, a, level);
      windowOn(w, 0, 2.3, LOW + 2 * TIER + 0.25, TOP - 0.45, 2, 2, level);
    }
    if (north && i === ring.length - 2)
      windowOn(w, w.width - 4.6, w.width, LOW + 2 * TIER + 0.25, TOP - 0.45, 3, 2, level);
    if (!north && i === 1) {
      windowOn(w, 5.75, 7, 1.5, 3.9, 2, 3, level);
      for (const s of [18, 22.8, 43.3, 48.1]) {
        windowOn(w, s - 0.9, s + 0.9, 1.6, 5, 2, 4, level);
        windowOn(w, s - 0.9, s + 0.9, LOW + 2 * TIER + 0.1, 9.8, 2, 3, level);
      }
    }
    // The tall service slot in the end wall beside the court.
    if (!north && i === 2) w.panel('trim', 10.9, 12.2, LOW, ENTRY.top, rgb('4b4238'), 0.09);
  });
  cap(out, 'roof', ring, TOP, roof);
}

function lightbox(out, level) {
  const x1 = Math.max(...site.lit.map(([x]) => x)),
    x0 = x1 - BOX.length;
  const ring = [
    [x0, BOX.z[0]],
    [x1, BOX.z[0]],
    [x1, BOX.z[1]],
    [x0, BOX.z[1]],
  ];
  const middle = (BOX.low + BOX.high) / 2;
  ring.forEach((a, i) => {
    const w = wall(out, a, ring[(i + 1) % 4]);
    const fine = level > 1;
    w.panel('lightbox', 0, w.width, BOX.low, BOX.high, fine ? LIGHT_JOINT : LIGHT[1]);
    const count = Math.round(w.width / [6.9, 3.45, 1.727, 1.727][level]);
    const u = w.width / count;
    if (!fine) {
      const half = level ? 0.07 : 0.12;
      w.panel('trim', 0, w.width, middle - half, middle + half, LIGHT_JOINT, 0.05);
      for (let c = 1; c < count; c++)
        w.panel('trim', c * u - half, c * u + half, BOX.low, BOX.high, LIGHT_JOINT, 0.09);
    } else
      for (let c = 0; c < count; c++)
        for (const [r, y0, y1] of [
          [0, BOX.low + 0.05, middle - 0.05],
          [1, middle + 0.05, BOX.high - 0.08],
        ])
          w.panel(
            'lightbox',
            c * u + 0.045,
            (c + 1) * u - 0.045,
            y0,
            y1,
            LIGHT[(c * 3 + r * 2 + i) % 4],
            0.05,
          );
  });
  cap(out, 'roof', ring, BOX.high, LIGHT[1]);
  const under = ring.map(([x, z]) => [x, BOX.low, z]);
  face(out, 'trim', under, SOFFIT, [0, -1, 0]);
}

/** The linking court under the box: glass toward the terrace, a warm recess at the other end. */
function court(out, level) {
  const ring = site.hall;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const w = wall(out, a, b);
    if (Math.abs(a[0] - b[0]) > 5) return;
    const terrace = a[0] > 0;
    w.panel('trim', 0, w.width, 0, BOX.low, terrace ? BRONZE : rgb('86704f'));
    if (!terrace) return;
    const count = level > 1 ? 7 : 1,
      u = (w.width - 0.12) / count;
    for (let c = 0; c < count; c++)
      for (const [y0, y1] of [
        [0.1, 3.6],
        [3.75, BOX.low - 0.1],
      ])
        w.panel('glass', 0.12 + c * u, (c + 1) * u, y0, y1, PANE, 0.06);
  });
}

/** The shallow reflecting pool, a flush bed of dark pebbles along the entrance wall, and its crossing. */
function pool(out) {
  for (const { lo, hi, z, top, base } of site.pools) {
    box(out, 'base', [lo, base, z[0]], [hi, top, z[1]], RIM);
    face(
      out,
      'bed',
      [
        [lo + 0.25, top + 0.04, z[0]],
        [hi - 0.25, top + 0.04, z[0]],
        [hi - 0.25, top + 0.04, z[1] - 0.25],
        [lo + 0.25, top + 0.04, z[1] - 0.25],
      ],
      PEBBLE,
      up,
    );
  }
  const { lo, hi, z, y, base } = site.crossing;
  const top = [
    [lo, y[0], z[0]],
    [hi, y[0], z[0]],
    [hi, y[1], z[1]],
    [lo, y[1], z[1]],
  ];
  face(out, 'base', top, RIM, up);
  const down = (p) => [p[0], base, p[2]];
  for (const [i, dir] of [
    [1, [1, 0, 0]],
    [2, [0, 0, 1]],
    [3, [-1, 0, 0]],
  ])
    face(
      out,
      'base',
      [top[i], top[(i + 1) % 4], down(top[(i + 1) % 4]), down(top[i])],
      RIM,
      dir,
    );
}

function build(out, level) {
  site.footprint.forEach((a, i) => {
    const w = wall(out, a, site.footprint[(i + 1) % site.footprint.length]);
    w.panel('base', 0, w.width, site.foundationY, 0, PLINTH);
  });
  cap(out, 'base', site.footprint, 0, PLINTH);
  gallery(out, NORTH, 0, GRASS, level);
  gallery(out, SOUTH, 3, ROOF, level);
  court(out, level);
  lightbox(out, level);
  pool(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
