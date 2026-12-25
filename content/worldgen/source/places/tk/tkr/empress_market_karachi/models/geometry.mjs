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
  paleStone = rgb('d4b284'),
  trim = rgb('dabc90'),
  darkStone = rgb('a98a64'),
  grey = rgb('a69c89');
const ceramic = rgb('a68169'),
  spire = rgb('80503f'),
  sage = rgb('48695c'),
  shade = rgb('433e35');
const paleDial = rgb('ddc7a4'),
  hand = rgb('53453a'),
  dialTone = rgb('3d3833');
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
    // Raised vent along the ridge.
    if (detail) {
      const half = length / 2 - depth * 0.33;
      const vent = (u, y, v) => (horizontal ? [rx + u, y, rz + v] : [rx + v, y, rz + u]);
      if (detail >= 2) block(out, 'shade', vent, [-half, 8.9, -0.95], [half, 9.55, 0.95], shade);
      loft(
        out,
        'roof',
        [
          [detail >= 2 ? 9.5 : 8.9, 0],
          [9.6, 0],
          [10.05, 1.2],
        ].map(([y, less]) => rectangle(rx, y, rz, horizontal ? 2 * half + 0.6 : 2.5 - less * 1.9, horizontal ? 2.5 - less * 1.9 : 2 * half + 0.6)),
        ceramic,
      );
    }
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
  openArch(
    out,
    court,
    side === 0 ? 2.77 : 1.61,
    2.97,
    1.98,
    0.94,
    side === 0 ? 7.94 : 6.48,
    innerGate,
    detail,
  );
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
    // The gable rises above the roof behind it, so its back is visible from the court.
    face(out, 'stone', [arch(gate, 6.77, -0.12), arch(-gate, 6.77, -0.12), arch(0, 8.92, -0.12)], stone);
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

/** Clock tower over the southeast entrance: balcony storey, battlements round the dials and a steep flared roof. */
function clockTower(out, detail) {
  const center = 25.78;
  const lower = [10.75, 12.48],
    upper = [10.2, 11.9];
  const ring = ([w, d], y, more) => {
    const [x, z] = [w + 2 * more, d + 2 * more];
    return detail ? chamferedRectangle(0, y, center, x, z, 0.12) : rectangle(0, y, center, x, z);
  };
  const stack = (key, color, base, levels) =>
    loft(
      out,
      key,
      levels.map(([y, more]) => ring(base, y, more)),
      color,
    );
  stack('stone', stone, lower, [
    [9.75, 0],
    [18.7, 0],
  ]);
  stack('stone', trim, lower, [
    [18.5, 0.42],
    [18.7, 0.52],
    [19.45, 0.52],
    [19.65, 0.36],
  ]);
  stack('stone', stone, upper, [
    [19.6, 0],
    [28.4, 0],
  ]);
  if (detail >= 2)
    stack('stone', trim, upper, [
      [26.75, 0.02],
      [26.85, 0.14],
      [27.05, 0.14],
      [27.15, 0.02],
    ]);
  stack('stone', trim, upper, [
    [28.3, 0.36],
    [28.45, 0.44],
    [29.5, 0.44],
    [29.75, 0.62],
    [30.05, 0.62],
  ]);
  stack('roof', spire, upper, [
    [30, 0.74],
    [30.3, 0.7],
    [31.5, -0.5],
    [39.5, -4.05],
    [39.72, -4.05],
  ]);
  loft(
    out,
    'metal',
    [
      [39.7, 0.34],
      [40.7, 0.16],
      [41.2, 0.3],
      [42.672, 0.08],
    ].map(([y, w]) => rectangle(0, y, center, w, w)),
    hand,
  );
  if (detail >= 2)
    for (const [w, d] of [
      [1.05, 0.08],
      [0.08, 1.9],
    ])
      box(out, 'metal', [-w, 39.7, center - d], [w, 40.3, center + d], hand);

  for (const side of [0, 1, 2, 3]) {
    const sideMap = mapAt(side, 0);
    const map = (x, y, z) => {
      const p = sideMap(x, y, z);
      return [p[0], p[1], p[2] + center];
    };
    const deep = side % 2 === 0 ? 1 : 0;
    const wide = 1 - deep;
    const low = lower[deep] / 2,
      high = upper[deep] / 2;
    const edge = lower[wide] / 2 + 0.36;
    const wall = low + 0.36;
    // Battlements: corner pieces, a low middle wall and a stepped gable that carries the dial.
    const block3 = (u0, u1, y1) => block(out, 'stone', map, [u0, 19.6, high - 0.05], [u1, y1, wall], paleStone);
    if (detail) {
      block3(-edge, edge, 20.75);
      for (const s of [-1, 1]) block3(s > 0 ? edge - 1.9 : -edge, s > 0 ? edge : -edge + 1.9, 22.25);
      block3(-2.1, 2.1, 24.2);
      block3(-1.25, 1.25, 25.5);
    } else block3(-2.1, 2.1, 24.9);
    const clock = 23.6;
    const count = [8, 12, 18, 24][detail];
    const dial = (radius, offset) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i * 2 * Math.PI) / count;
        return map(Math.cos(angle) * radius, clock + Math.sin(angle) * radius, wall + offset);
      });
    face(out, 'stone', dial(1.35, 0.04), trim);
    face(out, 'metal', dial(1.13, 0.08), dialTone);
    if (detail) {
      for (const [u, v, w] of detail < 2 ? [] : [
        [0.52, 0.4, 0.09],
        [-0.12, 0.88, 0.07],
      ])
        beam(out, 'metal', map(0, clock, wall + 0.13), map(u, clock + v, wall + 0.13), w, 0.05, paleDial);
      // Balcony with three lights behind it.
      block(out, 'stone', map, [-3.2, 10.35, low - 0.05], [3.2, 10.72, low + 1.05], trim);
      for (const [u, half, stem, rise] of [
        [-1.72, 0.55, 3.5, 0.95],
        [0, 0.72, 4.3, 1.2],
        [1.72, 0.55, 3.5, 0.95],
      ]) {
        framedPanel(out, (x, y, z) => map(x, y, z + low), u, 10.8, half, stem, rise, sage, detail >= 2);
        if (detail >= 2) {
          const hood = gothic(half + 0.3, stem + 0.1, rise + 0.32).slice(1, -1);
          for (let i = 1; i < hood.length; i++)
            beam(
              out,
              'stone',
              map(u + hood[i - 1][0], 10.8 + hood[i - 1][1], low + 0.12),
              map(u + hood[i][0], 10.8 + hood[i][1], low + 0.12),
              0.2,
              0.24,
              trim,
            );
        }
      }
      for (const u of detail < 2 ? [] : [-3.35, 3.35])
        framedPanel(out, (x, y, z) => map(x, y, z + high), u, 22.75, 0.26, 2, 0.55, shade, detail >= 2);
      // Lucarne on the slope of the roof.
      const slope = (y) => high - 0.5 - ((y - 31.5) * 3.55) / 8;
      const front = slope(32.2) + 0.1;
      block(out, 'roof', map, [-0.72, 32.2, slope(34) - 0.4], [0.72, 34, front], spire);
      const [l, r, t] = [map(-0.95, 33.95, front + 0.12), map(0.95, 33.95, front + 0.12), map(0, 35.9, front + 0.12)];
      const back = map(0, 35.9, slope(35.9) - 0.2);
      const [lb, rb] = [map(-0.95, 33.95, slope(33.95) - 0.3), map(0.95, 33.95, slope(33.95) - 0.3)];
      face(out, 'roof', [l, r, t], spire);
      face(out, 'roof', [r, rb, back, t], spire);
      face(out, 'roof', [lb, l, t, back], spire);
      framedPanel(out, (x, y, z) => map(x, y, z + front), 0, 32.4, 0.45, 1.45, 0.7, shade, false);
    }
    if (detail >= 2) {
      for (const u of [-1.12, 1.12]) block(out, 'stone', map, [u - 0.13, 10.72, low], [u + 0.13, 14.3, low + 0.34], trim);
      for (const u of range(-2.8, 5, 1.4))
        block(out, 'stone', map, [u - 0.2, 9.5, low - 0.02], [u + 0.2, 10.35, low + 0.72], darkStone);
      block(out, 'metal', map, [-3.12, 11.62, low + 0.92], [3.12, 11.7, low + 0.99], hand);
      for (const u of range(-3.08, 12, 0.56))
        block(out, 'metal', map, [u - 0.03, 10.72, low + 0.93], [u + 0.03, 11.62, low + 0.98], hand);
      // Two rows of small brackets under the ledge and under the eaves.
      for (const [half, y0, y1, depth, from] of [
        [lower[wide] / 2, 17.55, 18.5, 0.42, low],
        [upper[wide] / 2, 27.35, 28.3, 0.36, high],
      ]) {
        const n = Math.round((2 * half) / 0.92);
        for (const u of range(-half + half / n, n, (2 * half) / n))
          block(out, 'stone', map, [u - 0.22, y0, from - 0.02], [u + 0.22, y1, from + depth], trim);
      }
      for (const i of range(0, 12, 1)) {
        const a = (i * Math.PI) / 6;
        const tip = (q) => map(Math.cos(a) * q, clock + Math.sin(a) * q, wall + 0.11);
        beam(out, 'metal', tip(0.84), tip(1.04), 0.09, 0.05, paleDial);
      }
    }
  }
  if (!detail) return;
  // Stepped buttresses at both sides of the entrance.
  const gate = mapAt(0, zHalf + 1.24);
  for (const s of [-1, 1]) {
    const [u0, u1] = s > 0 ? [4.15, 5.4] : [-5.4, -4.15];
    block(out, 'stone', gate, [u0, -1.4, -0.1], [u1, 6.1, 0.95], stone);
    face(out, 'stone', [gate(u0 - 0.08, 6.05, 1.05), gate(u1 + 0.08, 6.05, 1.05), gate(u1 + 0.08, 8.3, 0), gate(u0 - 0.08, 8.3, 0)], trim);
    for (const [u, flip] of [
      [u0 - 0.08, 0],
      [u1 + 0.08, 1],
    ]) {
      const side = [gate(u, 6.05, 0), gate(u, 6.05, 1.05), gate(u, 8.3, 0)];
      face(out, 'stone', flip ? side.reverse() : side, trim);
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
