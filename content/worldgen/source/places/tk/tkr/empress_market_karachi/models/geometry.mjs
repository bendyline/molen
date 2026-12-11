/** Empress Market's four galleries and the southeast clock entrance. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  metal: {
    slot: 'trim',
    graph: 'metal_painted',
    metallic: 0.27,
    roughness: 0.63,
  },
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing and recessed openings',
    roughness: 0.86,
  },
};
const stone = rgb('cba675'),
  trim = rgb('dabc90'),
  darkStone = rgb('a98a64'),
  grey = rgb('a69c89');
const ceramic = rgb('a68169'),
  spire = rgb('846857'),
  sage = rgb('48695c'),
  shade = rgb('433e35');
const paleDial = rgb('ddc7a4'),
  hand = rgb('53453a');
const bandRoof = [3, 4, 5, 6, 7, 8, 9, 10];
const xHalf = 36.8,
  zHalf = 30.8;
const courtX = 17.5,
  courtZ = 13.5;

function mapAt(side, line) {
  return (u, y, v = 0) => {
    const n = line + v;
    switch (side) {
      case 0:
        return [u, y, n];
      case 1:
        return [n, y, -u];
      case 2:
        return [-u, y, -n];
      default:
        return [-n, y, u];
    }
  };
}

function face(out, key, points, color) {
  out.addConvexPolygon(
    key,
    'palette:#ffffff',
    points,
    normalFor(...points.slice(0, 3)),
    ([x, y, z]) => [x + z, y],
    color,
  );
}
function block(out, key, map, lo, hi, color) {
  const a = map(...lo),
    b = map(...hi);
  box(
    out,
    key,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    color,
  );
}

function gothic(width, stem, rise) {
  return [
    [-width, 0],
    [-width, stem],
    [-width * 0.84, stem + rise * 0.45],
    [-width * 0.46, stem + rise * 0.82],
    [0, stem + rise],
    [width * 0.46, stem + rise * 0.82],
    [width * 0.84, stem + rise * 0.45],
    [width, stem],
    [width, 0],
  ];
}

function framedPanel(out, map, u, floor, width, stem, rise, color, detail) {
  const shape = gothic(width, stem, rise).map(([x, y]) => map(u + x, floor + y, 0.08));
  // Point clockwise around the panel to face the street from each side.
  face(out, 'shade', [...shape].reverse(), color);
  if (detail) {
    const surround = gothic(width + 0.12, stem + 0.05, rise + 0.11).map(([x, y]) =>
      map(u + x, floor + y, 0.095),
    );
    for (let i = 1; i < shape.length; i++)
      face(out, 'stone', [shape[i - 1], shape[i], surround[i], surround[i - 1]], trim);
  }
}

function openArch(out, map, radius, stem, rise, thickness, top, outside, detail) {
  const shape =
    detail >= 2
      ? gothic(radius, stem, rise).slice(1, -1)
      : [
          [-radius, stem],
          [0, stem + rise],
          [radius, stem],
        ];
  block(out, 'stone', map, [-outside, 0, -thickness], [-radius, top, 0], stone);
  block(out, 'stone', map, [radius, 0, -thickness], [outside, top, 0], stone);
  for (let i = 1; i < shape.length; i++) {
    const [ax, ay] = shape[i - 1],
      [bx, by] = shape[i];
    face(out, 'stone', [map(ax, ay), map(bx, by), map(bx, top), map(ax, top)], stone);
    face(
      out,
      'stone',
      [
        map(bx, by, -thickness),
        map(ax, ay, -thickness),
        map(ax, top, -thickness),
        map(bx, top, -thickness),
      ],
      stone,
    );
    face(
      out,
      'stone',
      [map(ax, ay, -thickness), map(bx, by, -thickness), map(bx, by), map(ax, ay)],
      darkStone,
    );
    beam(out, 'stone', map(ax, ay, 0.13), map(bx, by, 0.13), 0.24, 0.2, trim);
  }
}

function rectangle(cx, y, cz, width, depth) {
  return [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ].map(([i, j]) => [cx + (i * width) / 2, y, cz + (j * depth) / 2]);
}

function roof(out, centerX, centerZ, w, d, eave, ridge, horizontal, detail) {
  const ring = (y, width, depth) =>
    detail
      ? chamferedRectangle(centerX, y, centerZ, width, depth, 0.16)
      : rectangle(centerX, y, centerZ, width, depth);
  const topW = horizontal ? Math.max(1, w - d * 0.67) : 0.86;
  const topD = horizontal ? 0.86 : Math.max(1, d - w * 0.67);
  loft(out, 'roof', [ring(eave, w, d), ring(ridge, topW, topD)], ceramic);
}

function range(origin, count, step) {
  return Array.from({ length: count }, (_, i) => origin + i * step);
}

function exterior(out, side, detail) {
  const horizontal = side % 2 === 0;
  const anchor = horizontal ? zHalf : xHalf;
  const interior = horizontal ? courtZ : courtX;
  const run = (horizontal ? xHalf : zHalf) - 8.3;
  const east = mapAt(side, anchor),
    court = mapAt((side + 2) % 4, -interior);
  const gate = side === 0 ? 5.4 : 2.57;
  const innerGate = side === 0 ? 4.37 : 2.42;
  const eave = 6.61;
  for (const sign of [-1, 1]) {
    const start = sign === 1 ? gate : -run,
      end = sign === 1 ? run : -gate;
    const mean = (start + end) / 2;
    const innerStart = (horizontal ? courtX : courtZ) + 0.45;
    const innerWest = sign === 1 ? innerGate : -innerStart;
    const innerEast = sign === 1 ? innerStart : -innerGate;
    block(out, 'stone', east, [start, 0, -1.18], [end, eave, 0], stone);
    block(out, 'foundation', east, [start, -2.4, -1.27], [end, 0.31, 0.065], grey);
    block(out, 'stone', east, [start, 6.02, -1.9], [end, 6.42, 0.15], trim);
    block(out, 'stone', court, [innerWest, 0, -1.06], [innerEast, eave, 0], stone);
    block(
      out,
      'foundation',
      east,
      [start, -0.29, interior - anchor - 0.26],
      [end, 0.02, 0.53],
      grey,
    );
    const [rx, , rz] = east(mean, 0, (interior - anchor) / 2);
    const length = end - start + 0.14,
      depth = anchor - interior + 0.35;
    roof(
      out,
      rx,
      rz,
      horizontal ? length : depth,
      horizontal ? depth : length,
      6.44,
      9.22,
      horizontal,
      detail,
    );
    // Retained gallery friezes and repeated shuttered openings on both sides of each gallery.
    if (detail) {
      const count = horizontal ? 7 : 6,
        space = (end - start - 0.6) / count;
      for (const u of range(start + space * 0.5, count, space)) {
        framedPanel(out, east, u, 1.52, 0.61, 2.99, 1.0, sage, detail >= 2);
        if (detail >= 2)
          block(out, 'stone', east, [u - 1.57, -0.14, 0.01], [u - 1.32, 5.77, 0.18], trim);
      }
      const innerCount = Math.max(2, Math.round((innerEast - innerWest) / 3.1));
      const innerSpace = (innerEast - innerWest) / innerCount;
      for (const u of range(innerWest + innerSpace * 0.5, innerCount, innerSpace))
        framedPanel(out, court, u, 1.12, 0.68, 2.38, 0.93, shade, detail >= 2);
      if (detail >= 2)
        for (const u of range(start + 0.52, Math.floor((end - start) / 0.93), 0.93))
          face(
            out,
            'stone',
            [
              east(u - 0.13, 5.98, 0.16),
              east(u + 0.13, 5.98, 0.16),
              east(u + 0.13, 6.22, 0.16),
              east(u - 0.13, 6.22, 0.16),
            ],
            darkStone,
          );
    }
  }
  // Only the southeast façade rises into the clock tower. The other three entrances are low gables.
  const projection = side === 0 ? 1.24 : 0.71;
  const arch = mapAt(side, anchor + projection);
  const span = side === 0 ? 3.17 : 1.69;
  openArch(
    out,
    arch,
    span,
    side === 0 ? 4.84 : 3.46,
    side === 0 ? 2.87 : 1.81,
    1.2,
    side === 0 ? 9.92 : 6.83,
    gate,
    detail,
  );
  openArch(out, court, side === 0 ? 2.77 : 1.61, 2.97, 1.98, 0.94, 6.48, innerGate, detail);
  const depth = interior - anchor - projection;
  block(out, 'foundation', arch, [-gate, -1.48, depth - 0.4], [gate, 0.02, 0.54], grey);
  for (let i = 0; i < 4; i++) {
    const begin = 0.38 + i * 0.31;
    block(
      out,
      'foundation',
      arch,
      [-span - 0.12, -1.42, begin],
      [span + 0.12, -0.13 * (i + 1), begin + 0.31],
      grey,
    );
  }
  if (side === 0) {
    block(out, 'stone', arch, [-gate, 0, depth], [-3.24, 8.42, -0.8], stone);
    block(out, 'stone', arch, [3.24, 0, depth], [gate, 8.42, -0.8], stone);
    block(out, 'stone', arch, [-gate, 7.9, depth], [gate, 9.96, -0.8], stone);
  }
  if (side !== 0) {
    const points = [arch(-gate, 6.77), arch(gate, 6.77), arch(0, 8.92)];
    face(out, 'stone', points, stone);
    const [cx, , cz] = east(0, 0, (interior - anchor) / 2);
    roof(
      out,
      cx,
      cz,
      horizontal ? 2 * gate + 0.2 : anchor - interior + 1.5,
      horizontal ? anchor - interior + 1.5 : 2 * gate + 0.2,
      6.65,
      8.85,
      !horizontal,
      detail,
    );
    for (const sign of [-1, 1])
      beam(out, 'stone', arch(sign * gate, 6.77, 0.11), arch(0, 8.92, 0.11), 0.18, 0.18, trim);
  }
}

function corners(out, detail) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cx = sx * (xHalf - 4.26),
        cz = sz * (zHalf - 4.26);
      const span = 8.68;
      const ring = (y, w) =>
        detail ? chamferedRectangle(cx, y, cz, w, w, 0.15) : rectangle(cx, y, cz, w, w);
      loft(out, 'foundation', [ring(-2.4, span), ring(0.36, span)], grey);
      loft(out, 'stone', [ring(0.36, span), ring(8.05, span)], stone);
      loft(out, 'stone', [ring(7.31, span + 0.28), ring(8.14, span + 0.54)], trim);
      loft(out, 'roof', [ring(8.11, span + 0.46), ring(11.88, 3.22), ring(12.29, 2.98)], ceramic);
      if (!detail) continue;
      for (const [side, faceCenter] of [
        [sz === 1 ? 0 : 2, sz === 1 ? cx : -cx],
        [sx === 1 ? 1 : 3, sx === 1 ? -cz : cz],
      ]) {
        const map = mapAt(side, (side % 2 === 0 ? Math.abs(cz) : Math.abs(cx)) + span / 2);
        for (const [offset, floor, rise] of [
          [-2.18, 1, 0.86],
          [0, 1.26, 1.42],
          [2.18, 1, 0.86],
        ])
          framedPanel(out, map, faceCenter + offset, floor, 0.86, 3.4, rise, sage, detail >= 2);
        if (detail >= 2)
          for (const u of range(faceCenter - 3.89, bandRoof.length, 0.98))
            block(out, 'stone', map, [u - 0.12, 7.33, 0.09], [u + 0.12, 7.79, 0.34], trim);
      }
    }
}

function clockTower(out, detail) {
  const center = 25.78;
  const ring = (y, width, depth = width) =>
    detail
      ? chamferedRectangle(0, y, center, width, depth, 0.4)
      : rectangle(0, y, center, width, depth);
  const tiers = [
    {
      key: 'stone',
      color: stone,
      levels: [
        [9.75, 10.75, 12.48],
        [16.62, 10.75, 11.64],
      ],
    },
    {
      key: 'stone',
      color: trim,
      levels: [
        [16.42, 10.8, 11.85],
        [16.92, 11.2, 12.24],
        [18.12, 11.2, 12.24],
        [18.4, 10.05, 10.2],
      ],
    },
    {
      key: 'stone',
      color: stone,
      levels: [
        [18.37, 9.93, 10.05],
        [25.02, 9.58, 9.93],
      ],
    },
    {
      key: 'stone',
      color: trim,
      levels: [
        [24.85, 9.68, 10.01],
        [25.19, 10.52, 10.68],
        [26.02, 10.52, 10.68],
        [26.18, 9.86, 10.22],
      ],
    },
    {
      key: 'stone',
      color: stone,
      levels: [
        [26.09, 9.47, 9.65],
        [29.0, 9.12, 9.31],
      ],
    },
    {
      key: 'stone',
      color: trim,
      levels: [
        [28.92, 9.12, 9.31],
        [29.25, 9.96, 10.12],
        [30.32, 9.96, 10.12],
        [30.58, 9.01, 9.19],
      ],
    },
    {
      key: 'roof',
      color: spire,
      levels: [
        [30.42, 9.53, 9.69],
        [31.2, 8.2, 8.32],
        [36.58, 4.3, 4.48],
        [41.83, 0.79, 0.91],
      ],
    },
    {
      key: 'metal',
      color: hand,
      levels: [
        [41.68, 0.84, 0.94],
        [42.38, 0.24, 0.28],
        [42.672, 0.095, 0.095],
      ],
    },
  ];
  for (const { key, color, levels } of tiers)
    loft(
      out,
      key,
      levels.map((l) => ring(...l)),
      color,
    );
  for (const side of [0, 1, 2, 3]) {
    const sideMap = mapAt(side, 0);
    const map = (x, y, z) => {
      const p = sideMap(x, y, z);
      return [p[0], p[1], p[2] + center];
    };
    const clockHeight = 24.02;
    const front = side % 2 === 0 ? 5.096 : 4.97;
    const count = [10, 14, 18, 22][detail];
    const dial = (radius, offset) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i * 2 * Math.PI) / count;
        return map(
          Math.cos(angle) * radius,
          clockHeight + Math.sin(angle) * radius,
          front + offset,
        );
      });
    face(out, 'stone', dial(1.47, 0.015), trim);
    face(out, 'metal', dial(1.14, 0.06), paleDial);
    beam(
      out,
      'metal',
      map(0, clockHeight, front + 0.09),
      map(0.71, clockHeight + 0.23, front + 0.09),
      0.075,
      0.066,
      hand,
    );
    beam(
      out,
      'metal',
      map(0, clockHeight, front + 0.09),
      map(-0.18, clockHeight + 0.76, front + 0.09),
      0.069,
      0.051,
      hand,
    );
    if (detail) {
      const [balconyZ, windowZ] = side % 2 === 0 ? [5.99, 5.98] : [5.4, 5.41];
      block(out, 'stone', map, [-3.18, 10.32, balconyZ], [3.18, 10.76, balconyZ + 0.81], trim);
      for (const u of [-2.02, 0, 2.02])
        framedPanel(
          out,
          (x, y, z) => map(x, y, z + windowZ),
          u,
          10.89,
          0.68,
          3.17,
          1.25,
          sage,
          detail >= 2,
        );
      for (const u of [-2.7, 2.7])
        framedPanel(
          out,
          (x, y, z) => map(x, y, z + front - 0.08),
          u,
          21.73,
          0.28,
          1.75,
          0.48,
          shade,
          detail >= 2,
        );
      framedPanel(
        out,
        (x, y, z) => map(x, y, z + 3.11),
        0,
        33.2,
        0.57,
        1.52,
        0.92,
        shade,
        detail >= 2,
      );
      if (detail >= 2) {
        for (const u of range(-4.06, 10, 0.9)) {
          block(
            out,
            'stone',
            map,
            [u - 0.12, 16.85, front + 0.17],
            [u + 0.12, 17.52, front + 0.56],
            darkStone,
          );
          block(
            out,
            'stone',
            map,
            [u - 0.12, 29.42, front - 0.45],
            [u + 0.12, 29.97, front + 0.04],
            darkStone,
          );
        }
        for (const i of range(0, 12, 1)) {
          const a = (i * Math.PI) / 6;
          const tip = (r) => map(Math.cos(a) * r, clockHeight + Math.sin(a) * r, front + 0.08);
          beam(out, 'metal', tip(0.9), tip(1.04), 0.047, 0.045, hand);
        }
      }
    }
  }
}

function courtPaving(out, detail) {
  const [left, right, back, front] = [-17.63, 17.89, -13.65, 13.88];
  box(out, 'foundation', [left, -0.19, back], [right, 0.024, front], rgb('a99d87'));
  if (detail < 2) return;
  const seam = rgb('9c917d');
  for (const z of range(-12, 13, 2))
    face(
      out,
      'foundation',
      [
        [left, 0.026, z - 0.028],
        [left, 0.026, z + 0.028],
        [right, 0.026, z + 0.028],
        [right, 0.026, z - 0.028],
      ],
      seam,
    );
  for (const x of range(-16, 17, 2))
    face(
      out,
      'foundation',
      [
        [x - 0.028, 0.026, back],
        [x - 0.028, 0.026, front],
        [x + 0.028, 0.026, front],
        [x + 0.028, 0.026, back],
      ],
      seam,
    );
}

function buildMarket(out, detail) {
  for (const side of [0, 1, 2, 3]) exterior(out, side, detail);
  corners(out, detail);
  clockTower(out, detail);
  courtPaving(out, detail);
}

export function buildSkyline(out) {
  for (const side of [0, 1, 2, 3]) {
    const horizontal = side % 2 === 0;
    const edge = horizontal ? zHalf : xHalf;
    const interior = horizontal ? courtZ : courtX;
    const map = mapAt(side, edge);
    const extent = (horizontal ? xHalf : zHalf) - 4.5;
    block(out, 'stone', map, [-extent, -2.4, interior - edge], [extent, 6.6, 0], stone);
    const [x, , z] = map(0, 0, (interior - edge) / 2);
    roof(
      out,
      x,
      z,
      horizontal ? extent * 2 : edge - interior,
      horizontal ? edge - interior : extent * 2,
      6.44,
      9.22,
      horizontal,
      0,
    );
  }
  corners(out, 0);
  box(out, 'stone', [-5.4, -0.5, 19], [5.4, 9.92, 32.04], stone);
  clockTower(out, 0);
}
export const buildDistrict = (out) => buildMarket(out, 1);
export const buildStreet = (out) => buildMarket(out, 2);
export const buildCloseup = (out) => buildMarket(out, 3);
