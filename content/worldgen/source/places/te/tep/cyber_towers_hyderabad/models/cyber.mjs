/** Cyber Towers at HITEC City. +Z points toward the photographed northeast approach. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.56 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.32 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.82 },
};

const radius = 46.8;
const corner = 1.225;
const soffit = 3.8;
const cornice = 32.12;
const pale = rgb('dad8cc');
const warm = rgb('bb8a62');
const returnWall = rgb('b18159');
const granite = rgb('918477');
const roofs = rgb('d8d4c6');
const pane = rgb('415354');
const vestibule = rgb('458e84');
const dark = rgb('44504b');
const tint = (color, amount) => color.map((v) => v * amount);
const ref = 'palette:#ffffff';

function face(out, slot, vertices, color) {
  quad(out, slot, vertices, normalFor(vertices[0], vertices[1], vertices[2]), color);
}

function cap(out, slot, vertices, color) {
  const indexes = earcut(vertices.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < indexes.length; i += 3) {
    const corners = indexes.slice(i, i + 3).map((k) => vertices[k]);
    if (normalFor(...corners)[1] < 0) corners.reverse();
    out.addTriangle(
      slot,
      ref,
      corners,
      normalFor(...corners),
      corners.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function arc(sign, t, y, r = radius) {
  const angle = corner * (1 - 2 * t) + (sign < 0 ? Math.PI : 0);
  return [r * Math.cos(angle), y, r * Math.sin(angle)];
}

function taper(sign, y, segments, r = radius) {
  const outer = Array.from({ length: segments + 1 }, (_, i) => arc(sign, i / segments, y, r));
  const inner = Array.from({ length: 9 }, (_, i) => arc(sign, 1 - i / 8, y, 23.6));
  return [...outer, [9.95 * sign, y, -29.45 * sign], ...inner, [10.15 * sign, y, 28.9 * sign]];
}

function shell(out, sign, low, high, r, segments, slot, wall, roof = wall) {
  const bottom = taper(sign, low, segments, r),
    top = taper(sign, high, segments, r);
  loft(out, slot, [bottom, top], wall, { cap: false });
  cap(out, 'roof', top, roof);
}

function paneStrip(out, sign, start, end, y, height, r, color) {
  face(
    out,
    'glass',
    [
      arc(sign, start, y, r),
      arc(sign, end, y, r),
      arc(sign, end, y + height, r),
      arc(sign, start, y + height, r),
    ],
    color,
  );
}

function ribbons(out, sign, segments, courses) {
  const stride = (30.35 - soffit) / courses;
  for (let storey = 0; storey < courses; storey++) {
    const y = soffit + (storey + 0.52) * stride;
    const height = Math.min(1.1, stride * 0.33);
    for (let i = 0; i < segments; i++) {
      const a = Math.max((i + 0.024) / segments, i < segments / 2 ? 0.02 : 0.52);
      const b = Math.min((i + 0.99) / segments, i < segments / 2 ? 0.48 : 0.98);
      if (b <= a) continue;
      const color = tint(pane, 0.93 + ((2 * storey + i) % 6) * 0.027);
      paneStrip(out, sign, a, b, y, height, radius + 0.075, color);
    }
  }
}

function lattice(out, sign, detail) {
  const starts = detail.bays;
  // Adjacent quadrants stop at a plain masonry spine about four metres wide.
  const span = 0.46;
  const band = (cornice - soffit - 0.7) / detail.rows;
  for (let row = 0; row < detail.rows; row++) {
    const low = soffit + 0.26 + row * band;
    const middle = low + band / 2,
      high = low + band;
    for (let bay = 0; bay < starts; bay++) {
      const half = starts / 2;
      const offset = bay < half ? 0.02 : 0.52;
      const station = (bayOffset) => offset + (((bay % half) + bayOffset) * span) / half;
      const a = station(0),
        b = station(0.5),
        c = station(1);
      const weld = (t, y) => arc(sign, t, y, radius + 0.38);
      const w = detail.bar;
      for (const [u, v, m, n] of [
        [a, middle, b, low],
        [b, low, c, middle],
        [a, middle, b, high],
        [b, high, c, middle],
      ]) {
        if (detail.ribs) {
          beam(out, 'trim', weld(u, v), weld(m, n), w, 0.3, pale);
        } else {
          face(
            out,
            'trim',
            [
              weld(u, v - w * 0.52),
              weld(m, n - w * 0.52),
              weld(m, n + w * 0.52),
              weld(u, v + w * 0.52),
            ],
            pale,
          );
        }
      }
      if (detail.fasteners && row < detail.rows - 1) {
        const [x, , z] = weld(b, high);
        box(out, 'trim', [x - 0.32, high - 0.3, z - 0.32], [x + 0.32, high + 0.3, z + 0.32], pale);
      }
    }
  }
}

function roofCrown(out, sign, detail) {
  const outer = radius + 0.87;
  const points = Array.from({ length: detail.arc + 1 }, (_, i) =>
    arc(sign, i / detail.arc, 34.65, outer),
  );
  beamPath(out, 'trim', points, 0.65, 0.53, pale);
  const ribs = detail.ringRibs;
  for (let index = 0; index <= ribs; index++) {
    const t = index / ribs;
    const toe = arc(sign, t, cornice - 0.08, radius - 2.4);
    const knee = arc(sign, t, 34.15, radius - 1.9);
    const edge = arc(sign, t, 34.65, outer);
    if (detail.ribs) {
      beam(out, 'trim', toe, knee, 0.26, 0.29, pale);
      beam(out, 'trim', knee, edge, 0.26, 0.26, pale);
    } else beam(out, 'trim', toe, edge, 0.34, 0.29, pale);
  }
}

function officeWing(out, sign, detail) {
  const { arc: segments, windows } = detail;
  shell(
    out,
    sign,
    0,
    detail.posts === 1 ? soffit + 0.1 : 2.92,
    radius - 1.9,
    segments,
    'base',
    granite,
    roofs,
  );
  if (detail.posts > 1)
    shell(out, sign, 2.8, soffit + 0.15, radius - 3.35, segments, 'glass', dark);
  shell(out, sign, soffit, cornice, radius, segments, 'wall', warm, roofs);
  // The cornice follows the outer curve only. The return and atrium surfaces
  // belong to the continuous wall below it.
  const band = (i, r, y) => arc(sign, i / segments, y, r);
  const low = cornice - 0.67,
    high = cornice - 0.13;
  for (let i = 0; i < segments; i++) {
    const edge = (j, y) => band(j, radius + 0.16, y);
    const join = (j, y) => band(j, radius - 0.06, y);
    face(
      out,
      'wall',
      [edge(i, low), edge(i + 1, low), edge(i + 1, high), edge(i, high)],
      returnWall,
    );
    face(
      out,
      'wall',
      [edge(i, high), edge(i + 1, high), join(i + 1, high), join(i, high)],
      returnWall,
    );
    face(out, 'wall', [join(i, low), join(i + 1, low), edge(i + 1, low), edge(i, low)], returnWall);
    if (!i)
      face(out, 'wall', [join(i, low), edge(i, low), edge(i, high), join(i, high)], returnWall);
    if (i === segments - 1)
      face(
        out,
        'wall',
        [edge(i + 1, low), join(i + 1, low), join(i + 1, high), edge(i + 1, high)],
        returnWall,
      );
  }
  ribbons(out, sign, segments, windows);
  lattice(out, sign, detail);
  roofCrown(out, sign, detail);
  for (let i = 0; i < detail.posts; i++) {
    const [x, , z] = arc(sign, (i + 0.5) / detail.posts, 0, radius - 0.9);
    box(out, 'base', [x - 0.52, 0, z - 0.52], [x + 0.52, soffit + 0.16, z + 0.52], granite);
  }
}

const glyph = {
  C: [
    [1, 0, 0.24, 0],
    [0.24, 0, 0, 0.22],
    [0, 0.22, 0, 0.78],
    [0, 0.78, 0.24, 1],
    [0.24, 1, 1, 1],
  ],
  Y: [
    [0, 1, 0.5, 0.47],
    [1, 1, 0.5, 0.47],
    [0.5, 0.47, 0.5, 0],
  ],
  B: [
    [0, 0, 0, 1],
    [0, 1, 0.69, 1],
    [0.69, 1, 1, 0.76],
    [1, 0.76, 0.73, 0.5],
    [0.73, 0.5, 0, 0.5],
    [0.73, 0.5, 1, 0.25],
    [1, 0.25, 0.74, 0],
    [0.74, 0, 0, 0],
  ],
  E: [
    [1, 0, 0, 0],
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.51, 0.8, 0.51],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.72, 1],
    [0.72, 1, 1, 0.77],
    [1, 0.77, 0.72, 0.51],
    [0.72, 0.51, 0, 0.51],
    [0.51, 0.51, 1, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  O: [
    [0.25, 0, 0.75, 0],
    [0.75, 0, 1, 0.24],
    [1, 0.24, 1, 0.76],
    [1, 0.76, 0.75, 1],
    [0.75, 1, 0.25, 1],
    [0.25, 1, 0, 0.76],
    [0, 0.76, 0, 0.24],
    [0, 0.24, 0.25, 0],
  ],
  W: [
    [0, 1, 0.22, 0],
    [0.22, 0, 0.5, 0.56],
    [0.5, 0.56, 0.78, 0],
    [0.78, 0, 1, 1],
  ],
  S: [
    [1, 1, 0.25, 1],
    [0.25, 1, 0, 0.75],
    [0, 0.75, 0.28, 0.51],
    [0.28, 0.51, 0.77, 0.51],
    [0.77, 0.51, 1, 0.25],
    [1, 0.25, 0.75, 0],
    [0.75, 0, 0, 0],
  ],
};

function letterLine(out, segments) {
  // Follow the terminal chord so the small raised letters sit on the flat panel.
  const [x0, , z0] = arc(-1, 1 - 1 / segments, 0),
    [x1, , z1] = arc(-1, 1, 0);
  const length = Math.hypot(x1 - x0, z1 - z0);
  const dx = (x1 - x0) / length,
    dz = (z1 - z0) / length;
  const point = (column, row, index) => {
    const along = (column - 0.5) * 0.64 - 1.16;
    return [
      x1 + dx * along - dz * 0.04,
      28.6 - 1.02 * index + row * 0.74,
      z1 + dz * along + dx * 0.04,
    ];
  };
  const label = 'CYBER TOWERS';
  for (const [index, letter] of [...label].entries()) {
    if (letter === ' ') continue;

    for (const [ax, ay, bx, by] of glyph[letter]) {
      beam(out, 'trim', point(ax, ay, index), point(bx, by, index), 0.085, 0.105, dark);
    }
  }
}

/** An estimated shallow apron lip lets the walker meet the landing without a vertical edge. */
function entryBevel(out, sign) {
  const z = sign > 0 ? 43.8 : -34.6;
  const end = z + 1.55 * sign;
  const y = sign > 0 ? 0.1328 : 0.23;
  const half = sign > 0 ? 13.93 : 10.05;
  const ring = [
    [-half, z],
    [-half, end],
    [half, end],
    [half, z],
  ];
  if (sign < 0) ring.reverse();
  const top = ring.map(([x, v]) => [x, v === z ? y : 0.008, v]);
  const bottom = ring.map(([x, v]) => [x, 0, v]);
  cap(out, 'base', top, sign > 0 ? rgb('c9c3b3') : roofs);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (top[i][2] === z && top[j][2] === z) continue;
    face(out, 'base', [top[i], bottom[i], bottom[j], top[j]], granite);
  }
}

function entrancePaving(out) {
  const tile = rgb('918277');
  const court = rgb('c9c3b3');
  const yAt = (z) => 0.23 - Math.max(0, z - 33) * 0.009;
  const corners = [
    [-10.05, 29.3],
    [-13.93, 43.8],
    [13.93, 43.8],
    [10.05, 29.3],
  ];
  const top = corners.map(([x, z]) => [x, yAt(z), z]);
  loft(out, 'base', [corners.map(([x, z]) => [x, 0, z]), top], court, { cap: false });
  cap(out, 'base', top, court);
  for (const x of [-8.1, -4.8, 4.8, 8.1])
    for (const z of [33.3, 36.2, 39.1, 42.0]) {
      const corners = [
        [x, z - 0.65],
        [x - 0.65, z],
        [x, z + 0.65],
        [x + 0.65, z],
      ];
      cap(
        out,
        'base',
        corners.map(([u, v]) => [u, yAt(v) + 0.015, v]),
        tile,
      );
    }
}

function foyer(out, detail) {
  const n = detail.arc;
  const capRing = (y, r) => radialRing(y, r, r, n * 2);
  const dome = rgb('465b54');
  loft(
    out,
    'glass',
    [capRing(31.55, 23.9), capRing(33.9, 19.5), capRing(34.81, 8.0), capRing(34.9, 3.4)],
    dome,
  );
  if (detail.posts > 1)
    for (const [x, z] of [
      [0, 20.7],
      [0, -20.7],
      [20.7, 0],
      [-20.7, 0],
    ]) {
      const toRing = (y, a, b) => radialRing(y, a, b, detail.ribs ? 18 : 10, [x, z]);
      const major = x === 0 ? 6.1 : 3.6,
        minor = x === 0 ? 3.6 : 6.1;
      loft(
        out,
        'roof',
        [toRing(32.53, major, minor), toRing(34.04, 0.86 * major, 0.86 * minor)],
        rgb('8c8e83'),
      );
    }
  if (detail.ribs) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const p = (r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
      beamPath(
        out,
        'trim',
        [p(23.9, 31.62), p(19.5, 33.96), p(8, 34.83), p(3.4, 34.9)],
        0.1,
        0.09,
        roofs,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const wallFace = (x, y) => [x, y, (28.75 - 0.75 * Math.pow(x / 10.3, 2)) * sign];
    const n = detail.portal;
    for (let i = 0; i < n; i++) {
      const x1 = -10.15 + (i * 20.3) / n,
        x2 = -10.15 + ((i + 1) * 20.3) / n;
      const row = [
        wallFace(x1, 0.25),
        wallFace(x2, 0.25),
        wallFace(x2, 30.52),
        wallFace(x1, 30.52),
      ];
      if (sign < 0) row.reverse();
      face(out, 'glass', row, tint(vestibule, 0.83 + (0.18 * (i % 4)) / 3));
      if (detail.ribs) {
        const [x, , z] = wallFace(x1, 0);
        box(out, 'trim', [x - 0.055, 0.18, z - 0.09], [x + 0.055, 30.7, z + 0.09], dark);
        for (let floor = 1; floor < 10; floor++) {
          const y = 3.02 * floor;
          const sill = [
            [x1, y],
            [x2, y],
            [x2, y + 0.11],
            [x1, y + 0.11],
          ].map(([u, v]) => {
            const [, , z] = wallFace(u, v);
            return [u, v, z + sign * 0.09];
          });
          if (sign < 0) sill.reverse();
          face(out, 'trim', sill, tint(dark, 1.22));
        }
      }
    }
    box(out, 'trim', [-10.45, 30.35, 28.3 * sign - 0.94], [10.45, 32.45, 28.3 * sign + 0.96], pale);
    box(
      out,
      'base',
      [-10.05, 0, Math.min(27.8 * sign, 34.6 * sign)],
      [10.05, 0.23, Math.max(27.8 * sign, 34.6 * sign)],
      roofs,
    );
    box(
      out,
      'glass',
      [-2.1, 0.23, 28.65 * sign - 0.28],
      [2.1, 3.09, 28.65 * sign + 0.28],
      tint(vestibule, 0.57),
    );
    if (detail.ribs)
      for (const x of [-2.08, -0.65, 0.65, 2.08]) {
        box(
          out,
          'trim',
          [x - 0.045, 0.22, 28.65 * sign - 0.31],
          [x + 0.045, 3.11, 28.65 * sign + 0.31],
          pale,
        );
      }
  }
  if (detail.posts > 1) {
    entrancePaving(out);
    entryBevel(out, 1);
    entryBevel(out, -1);
  }
  if (detail.signage) letterLine(out, detail.arc);
}

function build(out, detail) {
  for (const sign of [-1, 1]) officeWing(out, sign, detail);
  foyer(out, detail);
}

export const buildSkyline = (out) =>
  build(out, { arc: 6, windows: 3, bays: 4, rows: 3, bar: 0.52, posts: 1, portal: 3, ringRibs: 2 });
export const buildDistrict = (out) =>
  build(out, {
    arc: 16,
    windows: 9,
    bays: 12,
    rows: 5,
    bar: 0.48,
    posts: 6,
    portal: 10,
    ringRibs: 13,
  });
export const buildStreet = (out) =>
  build(out, {
    arc: 26,
    windows: 9,
    bays: 12,
    rows: 5,
    bar: 0.54,
    posts: 12,
    portal: 20,
    ringRibs: 28,
    ribs: true,
    signage: true,
  });
export const buildCloseup = (out) =>
  build(out, {
    arc: 34,
    windows: 9,
    bays: 12,
    rows: 5,
    bar: 0.54,
    posts: 16,
    portal: 26,
    ringRibs: 36,
    ribs: true,
    signage: true,
    fasteners: true,
  });
