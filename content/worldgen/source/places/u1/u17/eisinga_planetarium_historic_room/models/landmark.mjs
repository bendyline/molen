import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  palette,
  panel,
  plane,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { letterAt } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.93),
  joinery: surface('trim', 'wood_plain', 0.83),
  tile: surface('foundation', 'clay_fired', 0.91),
  brass: surface('trim', 'metal_bronze_cast', 0.41, 0.62),
  ink: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.89 },
  cloth: surface('trim', 'fabric_canvas', 0.93),
};

const C = palette({
  plaster: 'dfded2',
  ceiling: '28798b',
  ceilingLight: '318496',
  seam: '18434e',
  joinery: '3e8495',
  trim: '2a5766',
  panel: '4d8b9c',
  night: '21373f',
  blue: '44627c',
  wood: '88513b',
  darkWood: '3f302b',
  gold: 'd8a950',
  paint: 'dfc58e',
  black: '2e2925',
  tile: 'a15f46',
  brown: '895747',
  green: '6d7158',
  ivory: 'dedccc',
  glass: 'b4c8bd',
  curtain: 'b8a6a3',
  floorJoint: '5b5144',
  bed: 'd6c2a6',
  cabinet: '344941',
});

// In the exterior's frame +Z faces the canal. The planetarium occupies the rear
// room on the west side of the corridor, with the dial wall toward the street.
export const room = {
  width: 4.07,
  length: 5.41,
  height: 3.3,
  centerX: -0.88,
  frontZ: -7.93,
  floor: 0.12,
};
const left = room.centerX - room.width / 2,
  right = room.centerX + room.width / 2;
const front = room.frontZ,
  rear = front - room.length,
  floor = room.floor,
  ceiling = floor + room.height;
const span = 2 * Math.PI;
const center = [room.centerX + 0.02, front - 2.81];
const down = [0, -1, 0];
const yUp = [0, 1, 0];
const southWall = plane(front, -1),
  northWall = plane(rear, 1);

function ceilingQuad(out, slot, x0, x1, z0, z1, y, tint) {
  face(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    down,
    tint,
  );
}

function annulus(out, slot, at, normal, outer, inner, segments, tint, start = 0, arc = span) {
  for (let i = 0; i < segments; i++) {
    const a = start + (arc * i) / segments,
      b = start + (arc * (i + 1)) / segments;
    const points =
      inner > 0
        ? [at(a, inner), at(b, inner), at(b, outer), at(a, outer)]
        : [at(a, 0), at(b, outer), at(a, outer)];
    face(out, slot, points, normal, tint);
  }
}

function solarPoint(angle, r, y = ceiling - 0.006, origin = center) {
  return [origin[0] + Math.cos(angle) * r, y, origin[1] + Math.sin(angle) * r];
}

function ceilingBand(out, radius, width, tint, segments, origin = center) {
  annulus(
    out,
    'ink',
    (a, r) => solarPoint(a, r, ceiling - 0.006, origin),
    down,
    radius + width / 2,
    radius - width / 2,
    segments,
    tint,
  );
}

function ticks(out, at, normal, outer, inner, count, tint, offset = 0, skip = 1) {
  const half = (0.22 * span) / count;
  for (let i = 0; i < count; i++) {
    if (i % skip !== 0) continue;
    const a = offset + (span * i) / count;
    face(
      out,
      'ink',
      [at(a - half, inner), at(a + half, inner), at(a + half, outer), at(a - half, outer)],
      normal,
      tint,
    );
  }
}

// The lettering is small painted strokes, raised only enough to avoid coplanar faces.
function inscription(out, text, point, normal, width, height, tint) {
  const rows = 9,
    cols = text.length * 6;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const u = (col + 0.5) / 6,
        v = (row + 0.5) / rows;
      const letter = text[Math.floor(u)],
        x = (u % 1) / 0.75;
      const alternative =
        x <= 1 &&
        ((letter === 'O' && Math.abs(Math.hypot((x - 0.5) * 1.05, v - 0.5) - 0.46) < 0.1) ||
          (letter === 'U' && (Math.min(x, 1 - x) < 0.16 || (v < 0.2 && x > 0.14 && x < 0.88))) ||
          (letter === 'J' && (x > 0.65 || (v < 0.2 && x > 0.12))) ||
          (letter === 'G' &&
            (((v < 0.62 || x < 0.74) &&
              Math.abs(Math.hypot((x - 0.5) * 1.05, v - 0.5) - 0.46) < 0.1) ||
              (Math.abs(v - 0.49) < 0.095 && x > 0.56))) ||
          (letter === 'X' && Math.min(Math.abs(v - x), Math.abs(v + x - 1)) < 0.1));
      if (!alternative && !letterAt(text, u, v, 0.1)) continue;
      const a = width * (col / cols - 0.5),
        b = a + width / cols;
      const y = (height * row) / rows,
        y1 = y + height / rows;
      face(out, 'ink', [point(a, y), point(b, y), point(b, y1), point(a, y1)], normal, tint);
    }
  }
}

function ceilingOrbits(out, lod) {
  const segments = [32, 64, 96, 140][lod];
  const orbits = [
    { radius: 0.06, angle: 0.4, size: 0.021, color: C.paint },
    { radius: 0.112, angle: 4.18, size: 0.026, color: C.paint },
    { radius: 0.151, angle: 1.78, size: 0.032, color: C.blue },
    { radius: 0.235, angle: 2.9, size: 0.026, color: C.tile },
    { radius: 0.79, angle: 2.16, size: 0.057, color: C.gold },
    { radius: 1.524, angle: 1.8, size: 0.048, color: C.gold },
  ];
  for (let i = 0; i < orbits.length; i++) {
    const { radius, angle, size, color } = orbits[i];
    const origin = [center[0] + i * 0.006, center[1] - i * 0.004];
    const width = i < 4 ? 0.01 : i === 4 ? 0.022 : 0.049;
    ceilingBand(out, radius, width, C.paint, segments, origin);
    ceilingBand(out, radius + width * 0.67, 0.009, C.black, segments, origin);
    if (lod > 0)
      ticks(
        out,
        (a, r) => solarPoint(a, r, ceiling - 0.008, origin),
        down,
        radius + width / 2,
        radius - width / 2,
        i < 4 ? 36 : lod > 1 ? 144 : 72,
        C.black,
      );
    const [x, , z] = solarPoint(angle, radius, ceiling, origin);
    const y = ceiling - (i === 4 ? 0.31 : 0.22 + 0.041 * i);
    beam(out, 'ink', [x, y, z], [x, ceiling, z], 0.0036, 0.0036, C.black);
    sphere(
      out,
      i < 4 ? 'joinery' : 'brass',
      [x, y, z],
      [size, size, size],
      color,
      [8, 12, 16, 20][lod],
      [4, 6, 8, 10][lod],
    );
    if (i === 5)
      annulus(
        out,
        'brass',
        (a, r) => [x + r * Math.cos(a), y + r * 0.21 * Math.sin(a), z + r * Math.sin(a)],
        yUp,
        0.079,
        0.056,
        segments,
        C.gold,
      );
  }
  const sunY = ceiling - 0.52;
  beam(
    out,
    'ink',
    [center[0], sunY, center[1]],
    [center[0], ceiling, center[1]],
    0.0048,
    0.0048,
    C.black,
  );
  sphere(
    out,
    'brass',
    [center[0], sunY, center[1]],
    [0.095, 0.095, 0.095],
    C.gold,
    [12, 20, 28, 36][lod],
    [6, 10, 12, 16][lod],
  );
  ceilingBand(out, 1.74, 0.082, C.paint, segments);
  ceilingBand(out, 1.8288, 0.052, C.paint, segments);
  const datePoint = (a, r) => solarPoint(a, r, ceiling - 0.009);
  ticks(out, datePoint, down, 1.8548, 1.825, lod > 1 ? 360 : 90, C.black);
  ticks(out, datePoint, down, 1.782, 1.756, lod > 1 ? 180 : 60, C.black);
  for (let i = 0; i < 12; i++) {
    const a = (span * i) / 12;
    const calendarPanel = (angle, r) => solarPoint(angle, r, ceiling - 0.011);
    annulus(
      out,
      'ink',
      calendarPanel,
      down,
      1.795,
      1.7,
      Math.max(4, (segments / 12) | 0),
      C.black,
      a + 0.03,
      0.11,
    );
    // Fine radius lines on the blue boards connect the outer reading scales.
    if (lod > 0)
      beam(
        out,
        'ink',
        solarPoint(a, 0.25, ceiling - 0.004),
        solarPoint(a, 1.688, ceiling - 0.004),
        0.0028,
        0.0016,
        C.seam,
      );
    if (lod > 2) {
      const label = [
        'IAN',
        'FEB',
        'MAR',
        'APR',
        'MAI',
        'IVN',
        'IVL',
        'AVG',
        'SEP',
        'OCT',
        'NOV',
        'DEC',
      ][i];
      inscription(
        out,
        label,
        (u, v) => solarPoint(a + 0.085 + u / 1.746, 1.723 + v, ceiling - 0.013),
        down,
        0.105,
        0.034,
        C.paint,
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = left + 0.47 + i * 0.777,
      z = front - 0.425;
    const at = (a, r) => [x + Math.cos(a) * r, ceiling - 0.009, z + Math.sin(a) * r];
    const radius = i === 2 ? 0.235 : 0.183;
    annulus(out, 'ink', at, down, radius, 0, segments / 2, C.night);
    annulus(
      out,
      'ink',
      (a, r) => [...at(a, r)].map((v, j) => (j === 1 ? v - 0.002 : v)),
      down,
      radius,
      radius - 0.034,
      segments / 2,
      C.paint,
    );
    ticks(
      out,
      (a, r) => [...at(a, r)].map((v, j) => (j === 1 ? v - 0.003 : v)),
      down,
      radius,
      radius - 0.021,
      24,
      C.black,
    );
    beam(out, 'ink', at(i * 0.4, 0), at(i * 0.4, radius * 0.78), 0.013, 0.003, C.gold);
  }
}

function frame(out, wall, x0, x1, bottom, top, depth, tint, width = 0.042) {
  panel(out, 'joinery', wall, x0, x0 + width, bottom, top, depth, tint);
  panel(out, 'joinery', wall, x1 - width, x1, bottom, top, depth, tint);
  panel(out, 'joinery', wall, x0 + width, x1 - width, bottom, bottom + width, depth, tint);
  panel(out, 'joinery', wall, x0 + width, x1 - width, top - width, top, depth, tint);
}

function wallDial(out, x, y, radius, pale, index, lod) {
  const at = (depth) => (a, r) => southWall.p(x + r * Math.cos(a), y + r * Math.sin(a), depth);
  const normal = southWall.normal,
    n = [24, 40, 56, 80][lod];
  annulus(out, 'ink', at(0.039), normal, radius, 0, n, pale ? C.ivory : C.night);
  annulus(out, 'ink', at(0.041), normal, radius, radius * 0.77, n, C.paint);
  annulus(out, 'ink', at(0.043), normal, radius * 1.018, radius * 0.99, n, C.black);
  ticks(out, at(0.045), normal, radius * 0.98, radius * 0.88, 12, C.black, 0.135);
  if (lod > 2)
    for (const [i, numeral] of [
      'I',
      'II',
      'III',
      'IV',
      'V',
      'VI',
      'VII',
      'VIII',
      'IX',
      'X',
      'XI',
      'XII',
    ].entries()) {
      const a = ((2 - i) * span) / 12,
        inner = radius * 0.81;
      inscription(
        out,
        numeral,
        (u, v) =>
          southWall.p(
            x + Math.cos(a) * (inner + v) - Math.sin(a) * u,
            y + Math.sin(a) * (inner + v) + Math.cos(a) * u,
            0.047,
          ),
        normal,
        Math.min(0.069, 0.018 * numeral.length),
        0.024,
        C.black,
      );
    }
  if (lod > 0) ticks(out, at(0.046), normal, radius * 0.81, radius * 0.76, 60, C.black);
  beam(
    out,
    'ink',
    at(0.049)(index, 0),
    at(0.049)(index, radius * 0.72),
    0.019,
    0.006,
    pale ? C.black : C.gold,
  );
  annulus(out, 'brass', at(0.057), normal, radius * 0.109, 0, 20, C.gold);
}

function dialWall(out, lod) {
  const margin = 0.2,
    halfBed = 0.62,
    bedX = room.centerX;
  const a = bedX - halfBed,
    b = bedX + halfBed,
    lintel = floor + 2.1,
    band = floor + 2.28;
  for (const [x0, x1] of [
    [left, a],
    [b, right],
  ])
    panel(out, 'joinery', southWall, x0, x1, floor, band, 0, C.joinery);
  panel(out, 'joinery', southWall, left, right, lintel, ceiling, 0, C.joinery);
  for (const x of [left + 0.16, a - 0.08, b + 0.08, right - 0.16]) {
    block(out, 'joinery', x - 0.063, floor, front - 0.08, 0.126, 2.17, 0.08, C.panel);
    block(out, 'joinery', x - 0.095, floor, front - 0.113, 0.19, 0.15, 0.115, C.trim);
  }
  for (const [y, w, d] of [
    [lintel - 0.04, 0.08, 0.087],
    [band - 0.04, 0.05, 0.063],
    [ceiling - 0.09, 0.09, 0.065],
  ]) {
    block(out, 'joinery', left, y, front - d, room.width, w, d, C.trim);
  }
  const depth = 0.44;
  block(out, 'joinery', a, floor + 0.065, front, 2 * halfBed, 0.32, depth, C.wood);
  block(out, 'joinery', a, floor + 0.338, front - 0.075, 2 * halfBed, 0.08, depth, C.bed);
  block(out, 'joinery', a, floor + 0.4, front + depth - 0.025, 2 * halfBed, 1.67, 0.03, C.wood);
  block(out, 'joinery', a, floor + 2.05, front, 2 * halfBed, 0.064, depth, C.darkWood);
  block(out, 'joinery', a - 0.035, floor + 0.34, front, 0.043, 1.76, depth, C.wood);
  block(out, 'joinery', b - 0.008, floor + 0.34, front, 0.043, 1.76, depth, C.wood);
  const pleats = [4, 6, 10, 14][lod];
  for (const side of [-1, 1]) {
    for (let i = 0; i < pleats; i++) {
      const u0 = i / pleats,
        u1 = (i + 1) / pleats;
      const p = (u, edge, i) => [
        bedX + side * (0.45 + 0.17 * u + (edge ? 0.045 * u : 0)),
        edge ? lintel - 0.023 : floor + 0.61 + 0.42 * (1 - u),
        front - 0.018 - 0.012 * (i % 2),
      ];
      face(
        out,
        'cloth',
        [p(u0, true, i), p(u1, true, i + 1), p(u1, false, i + 1), p(u0, false, i)],
        southWall.normal,
        C.curtain,
      );
    }
    const x0 = side < 0 ? left + margin + 0.14 : b + 0.22;
    const x1 = side < 0 ? a - 0.22 : right - margin - 0.14;
    frame(out, southWall, x0, x1, floor + 0.18, lintel - 0.13, 0.044, C.trim);
    panel(
      out,
      'ink',
      southWall,
      x0 + 0.045,
      x1 - 0.045,
      floor + 0.89,
      lintel - 0.18,
      0.023,
      C.glass,
    );
    for (let i = 1; i < 3; i++) {
      const u = x0 + ((x1 - x0) * i) / 3;
      panel(
        out,
        'joinery',
        southWall,
        u - 0.012,
        u + 0.012,
        floor + 0.89,
        lintel - 0.13,
        0.049,
        C.trim,
      );
      const y = floor + 0.89 + ((lintel - 0.18 - floor - 0.89) * i) / 3;
      panel(out, 'joinery', southWall, x0, x1, y - 0.012, y + 0.012, 0.049, C.trim);
    }
    frame(
      out,
      southWall,
      x0 + 0.035,
      x1 - 0.035,
      floor + 0.24,
      floor + 0.82,
      0.047,
      C.panel,
      0.028,
    );
    sphere(
      out,
      'brass',
      southWall.p(x1 - 0.1, floor + 0.93, 0.062),
      [0.016, 0.016, 0.016],
      C.gold,
      10,
      6,
    );
  }
  for (const [i, x] of [bedX - 1.25, bedX, bedX + 1.25].entries()) {
    const y = band + 0.43;
    frame(out, southWall, x - 0.47, x + 0.47, band + 0.07, ceiling - 0.1, 0.028, C.panel);
    wallDial(out, x, y, i === 1 ? 0.26 : 0.208, i === 1, i + 0.48, lod);
    panel(
      out,
      'ink',
      southWall,
      x - 0.34,
      x + 0.34,
      ceiling - 0.218,
      ceiling - 0.159,
      0.042,
      C.paint,
    );
    if (lod > 2)
      inscription(
        out,
        ['DE MAAN GAAT ONDER', 'MAAN', 'DE MAAN KOMT OP'][i],
        (u, v) => southWall.p(x - u, ceiling - 0.209 + v, 0.044),
        southWall.normal,
        i === 1 ? 0.18 : 0.63,
        0.035,
        C.black,
      );
  }
}

function sash(out, x, width, low, high) {
  const a = x - width / 2,
    b = x + width / 2;
  panel(out, 'ink', northWall, a, b, low, high, 0.004, C.glass);
  frame(out, northWall, a - 0.046, b + 0.046, low - 0.05, high + 0.046, 0.032, C.trim, 0.051);
  for (const dx of [a + width / 3, a + (2 * width) / 3])
    panel(out, 'joinery', northWall, dx - 0.014, dx + 0.014, low, high, 0.035, C.panel);
  for (let i = 1; i < 6; i++) {
    const y = low + ((high - low) * i) / 6;
    const w = i === 3 ? 0.03 : 0.013;
    panel(out, 'joinery', northWall, a, b, y - w, y + w, 0.04, C.panel);
  }
  block(out, 'joinery', a - 0.08, low - 0.062, rear - 0.04, width + 0.16, 0.061, 0.19, C.trim);
}

function roomShell(out, lod) {
  const w = room.width,
    l = room.length;
  block(out, 'tile', left, floor - 0.09, rear, w, 0.09, l, C.floorJoint);
  const tile = lod > 0 ? 0.16 : 0.32,
    padding = lod > 1 ? 0.0023 : 0.0015;
  for (let row = 0; row < Math.ceil(l / tile); row++)
    for (let col = 0; col < Math.ceil(w / tile); col++) {
      const x = left + col * tile,
        z = rear + row * tile,
        x1 = Math.min(x + tile, right),
        z1 = Math.min(z + tile, front);
      if (x1 - x <= padding || z1 - z <= padding) continue;
      const tint =
        (row * 7 + col * 3) % 17 < 4 ? C.green : (row + col * 4) % 7 < 2 ? C.brown : C.tile;
      face(
        out,
        'tile',
        [
          [x, floor + 0.002, z],
          [x1 - padding, floor + 0.002, z],
          [x1 - padding, floor + 0.002, z1 - padding],
          [x, floor + 0.002, z1 - padding],
        ],
        yUp,
        tint,
      );
    }
  block(out, 'plaster', left - 0.1, floor, rear, 0.1, room.height, l, C.plaster);
  block(out, 'plaster', right, floor, rear, 0.1, room.height, l - 0.88, C.plaster);
  block(
    out,
    'plaster',
    right,
    floor + 2.12,
    front - 0.88,
    0.1,
    room.height - 2.12,
    0.88,
    C.plaster,
  );
  block(out, 'plaster', left, floor, rear - 0.1, w, room.height, 0.1, C.plaster);
  const board = w / 22;
  for (let i = 0; i < 22; i++)
    ceilingQuad(
      out,
      'joinery',
      left + i * board,
      left + (i + 1) * board - 0.0026,
      rear,
      front,
      ceiling,
      i % 7 === 2 ? C.ceilingLight : C.ceiling,
    );
  block(out, 'joinery', left, ceiling + 0.003, rear, w, 0.07, l, C.seam);
  for (const x of [left, right - 0.061]) {
    block(out, 'joinery', x, ceiling - 0.064, rear, 0.061, 0.065, l, C.trim);
    block(out, 'joinery', x, floor, rear, 0.061, 0.112, l, C.trim);
  }
  // The paneled corridor door closes the room model at the documented existing opening.
  const entrance = front - 0.86;
  block(out, 'joinery', right - 0.018, floor + 0.012, entrance, 0.082, 2.12, 0.85, C.joinery);
  for (const z of [entrance, front - 0.053])
    block(out, 'joinery', right - 0.061, floor, z, 0.077, 2.17, 0.057, C.trim);
  block(out, 'joinery', right - 0.06, floor + 2.093, entrance, 0.077, 0.065, 0.86, C.trim);
  const innerX = right - 0.027;
  for (const [low, high] of [
    [0.19, 0.94],
    [1.1, 1.91],
  ]) {
    face(
      out,
      'joinery',
      [
        [innerX, floor + low, entrance + 0.115],
        [innerX, floor + low, front - 0.123],
        [innerX, floor + high, front - 0.123],
        [innerX, floor + high, entrance + 0.115],
      ],
      [-1, 0, 0],
      C.panel,
    );
  }
  sphere(
    out,
    'brass',
    [right - 0.064, floor + 1.025, entrance + 0.14],
    [0.016, 0.02, 0.02],
    C.gold,
    12,
    6,
  );
  block(out, 'joinery', left, ceiling - 0.064, rear, w, 0.065, 0.066, C.trim);
  for (const x of [left + 0.76, right - 0.76]) sash(out, x, 1.1, floor + 0.51, floor + 2.86);
  const mantle = room.centerX - 0.53;
  block(out, 'joinery', mantle, floor, rear, 1.06, 2.72, 0.29, C.trim);
  block(out, 'plaster', mantle + 0.08, floor + 1.4, rear + 0.29, 0.9, 1.16, 0.022, C.plaster);
  block(out, 'joinery', mantle - 0.047, floor + 1.34, rear - 0.023, 1.154, 0.087, 0.39, C.trim);
  block(out, 'ink', mantle + 0.12, floor + 0.09, rear + 0.304, 0.82, 1.19, 0.01, C.night);
  block(out, 'tile', mantle + 0.035, floor + 0.005, rear, 0.99, 0.049, 0.55, C.green);
  const borderY = floor + 0.62;
  for (const x of [left + 0.008, right - 0.01]) {
    const faceDirection = x < room.centerX ? 1 : -1;
    const stop = faceDirection === 1 ? front : front - 0.88;
    face(
      out,
      'plaster',
      [
        [x, floor + 0.106, rear],
        [x, floor + 0.106, stop],
        [x, borderY, stop],
        [x, borderY, rear],
      ],
      [faceDirection, 0, 0],
      C.ivory,
    );
    block(out, 'joinery', x - 0.013, borderY, rear, 0.026, 0.036, stop - rear, C.trim);
    if (lod > 1)
      for (let j = 0; j < Math.floor((stop - rear) / 0.16); j++)
        for (let i = 0; i < 3; i++) {
          const z = rear + 0.08 + j * 0.16,
            y = floor + 0.19 + i * 0.15,
            x1 = x + faceDirection * 0.0015;
          face(
            out,
            'ink',
            [
              [x1, y + 0.028, z],
              [x1, y, z + 0.021],
              [x1, y - 0.028, z],
              [x1, y, z - 0.021],
            ],
            [faceDirection, 0, 0],
            C.blue,
          );
        }
  }
}

function furniture(out, lod) {
  // Turned table legs and dark oval top. The visitor photo supplies its position and finish.
  const z = front - 2.19,
    x = room.centerX - 0.1,
    tableY = floor + 0.76;
  const at = (a, r) => [x + Math.cos(a) * r, tableY, z + 0.65 * Math.sin(a) * r];
  const count = [18, 30, 44, 56][lod];
  annulus(out, 'joinery', at, yUp, 0.64, 0, count, C.darkWood);
  for (let i = 0; i < count; i++) {
    const a = (span * i) / count,
      b = (span * (i + 1)) / count;
    const under = (c) => [at(c, 0.62)[0], tableY - 0.067, at(c, 0.62)[2]];
    face(
      out,
      'joinery',
      [at(a, 0.64), at(b, 0.64), under(b), under(a)],
      [Math.cos(a), 0, Math.sin(a)],
      C.darkWood,
    );
  }
  for (const dx of [-0.41, 0.41])
    for (const dz of [-0.22, 0.22]) {
      block(out, 'joinery', x + dx - 0.034, floor, z + dz - 0.036, 0.068, 0.67, 0.072, C.darkWood);
      if (lod > 0)
        for (const h of [0.13, 0.25, 0.43, 0.57])
          sphere(
            out,
            'joinery',
            [x + dx, floor + h, z + dz],
            [0.054, 0.073, 0.054],
            C.darkWood,
            10,
            6,
          );
    }
  // Tall glazed display cabinet on the west wall, with plate silhouettes in the open front.
  const wx = left + 0.016,
    wz = front - 0.93;
  block(out, 'joinery', wx, floor, wz - 0.72, 0.2, 2.13, 0.72, C.cabinet);
  for (const zz of [wz - 0.72, wz - 0.045])
    block(out, 'joinery', wx, floor, zz, 0.34, 2.12, 0.045, C.cabinet);
  for (const h of [0.38, 0.79, 1.2, 1.61, 2.1])
    block(out, 'joinery', wx, floor + h, wz - 0.72, 0.34, 0.042, 0.72, C.cabinet);
  if (lod > 0)
    for (const h of [0.53, 0.94, 1.35, 1.77])
      for (const zz of [wz - 0.51, wz - 0.24]) {
        const at = (a, r) => [wx + 0.25, floor + h + Math.cos(a) * r, zz + Math.sin(a) * r];
        annulus(out, 'ink', at, [1, 0, 0], 0.095, 0, 20, C.ivory);
        annulus(
          out,
          'ink',
          (a, r) => [wx + 0.252, ...at(a, r).slice(1)],
          [1, 0, 0],
          0.081,
          0.069,
          20,
          C.blue,
        );
      }
  // Two framed astronomical plates flank the passage in the reference view.
  const wallX = right - 0.018;
  for (const [dz, w, h] of [
    [1.36, 0.52, 0.73],
    [2.27, 0.67, 0.79],
  ]) {
    const y = floor + 1.48,
      z = front - dz;
    block(out, 'joinery', wallX - 0.037, y, z - w / 2, 0.038, h, w, C.darkWood);
    face(
      out,
      'ink',
      [
        [wallX - 0.039, y + 0.034, z - w / 2 + 0.03],
        [wallX - 0.039, y + 0.034, z + w / 2 - 0.03],
        [wallX - 0.039, y + h - 0.034, z + w / 2 - 0.03],
        [wallX - 0.039, y + h - 0.034, z - w / 2 + 0.03],
      ],
      [-1, 0, 0],
      C.paint,
    );
    const p = (a, r) => [wallX - 0.041, y + h * 0.53 + r * Math.cos(a), z + r * Math.sin(a)];
    for (const r of [w * 0.33, w * 0.22, w * 0.1])
      annulus(out, 'ink', p, [-1, 0, 0], r, r - 0.006, 36, C.blue);
  }
}

function ceilingSilhouette(out) {
  for (const [radius, width] of [
    [0.23, 0.014],
    [0.79, 0.018],
    [1.524, 0.045],
    [1.74, 0.072],
    [1.8288, 0.047],
  ]) {
    ceilingBand(out, radius, width, C.paint, 22);
  }
  sphere(out, 'brass', [center[0], ceiling - 0.52, center[1]], [0.095, 0.095, 0.095], C.gold, 8, 4);
}

export function buildSkyline(out) {
  block(out, 'tile', left, floor - 0.09, rear, room.width, 0.09, room.length, C.tile);
  block(out, 'joinery', left, ceiling, rear, room.width, 0.07, room.length, C.ceiling);
  block(out, 'plaster', left - 0.1, floor, rear, 0.1, room.height, room.length, C.plaster);
  block(out, 'plaster', right, floor, rear, 0.1, room.height, room.length, C.plaster);
  block(out, 'plaster', left, floor, rear - 0.1, room.width, room.height, 0.1, C.plaster);
  panel(out, 'joinery', southWall, left, right, floor, ceiling, 0, C.joinery);
  for (const [i, x] of [room.centerX - 1.25, room.centerX, room.centerX + 1.25].entries()) {
    const r = i === 1 ? 0.26 : 0.208;
    annulus(
      out,
      'ink',
      (a, d) => southWall.p(x + d * Math.cos(a), floor + 2.72 + d * Math.sin(a), 0.025),
      southWall.normal,
      r,
      0,
      14,
      C.paint,
    );
  }
  ceilingSilhouette(out);
}

export function buildDistrict(out) {
  roomShell(out, 0);
  dialWall(out, 0);
  ceilingSilhouette(out);
  furniture(out, 0);
}

function buildDetail(out, lod) {
  roomShell(out, lod);
  dialWall(out, lod);
  ceilingOrbits(out, lod);
  furniture(out, lod);
}

export const buildStreet = (out) => buildDetail(out, 2);
export const buildCloseup = (out) => buildDetail(out, 3);
export const buildMaster = buildCloseup;
export const buildTier = (out, lod) =>
  [buildSkyline, buildDistrict, buildStreet, buildCloseup][lod](out);
