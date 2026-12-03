import { readFileSync } from 'node:fs';
import {
  areaSign,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  trim: surface('trim', 'brick_stack', 0.91),
  lime: surface('wall', 'plaster_lime', 0.94),
  stone: surface('foundation', 'stone_limestone_weathered', 0.94),
  wood: surface('door', 'wood_vertical', 0.94),
  grille: surface('trim', 'metal_bronze_cast', 0.94),
};
const C = palette({
  wall: 'b1a188',
  warm: 'b8a083',
  shadow: 'a1917a',
  mortar: 'b4a58d',
  trim: 'c6b599',
  lime: 'cbbda1',
  pale: 'd1c3a8',
  roof: 'b7aa95',
  stone: 'a5a29a',
  timber: '806b54',
  dark: '5e5047',
  top: 'c6baa4',
  age: '9d856c',
  redBrick: 'a88970',
});
const {
  axis: [U, V],
  nativePlan: ring,
  pads,
  bottom,
} = JSON.parse(readFileSync(new URL('../naqshband-plan.json', import.meta.url), 'utf8'));
const UP = [0, 1, 0];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const local = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
function inMap(out) {
  const wrap = (key) => (s, r, p, n, u, c) => out[key](s, r, p.map(local), local(n), u, c);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const at = (w, a, y, d) => w.p(a, y, d);
function quad(out, w, slot, points, normal, color) {
  face(
    out,
    slot,
    points.map(([a, y, d]) => at(w, a, y, d)),
    normal,
    color,
  );
}
function archRows(y, spring, top, half, lod) {
  const upper =
    lod < 2
      ? [
          [0, 1],
          [0.61, 0.68],
          [1, 0.001],
        ]
      : [
          [0, 1],
          [0.25, 0.972],
          [0.47, 0.86],
          [0.64, 0.691],
          [0.79, 0.476],
          [0.91, 0.24],
          [1, 0.001],
        ];
  return [[y, half], ...upper.map(([a, b]) => [mix(spring, top, a), half * b])];
}
function vaultedBay(out, w, p, lod) {
  const { mid, half, low, spring, tall, roof, left, right, depth, cavity, frame, shell } = p;
  const rows = archRows(low, spring, tall, half, lod);
  for (let i = 1; i < rows.length; i++) {
    const [a, ra] = rows[i - 1],
      [b, rb] = rows[i];
    const eroded = tint(shell, C.shadow, (i % 4) * 0.032);
    for (const side of [-1, 1]) {
      const border = side < 0 ? left : right;
      const x = mid + side * ra,
        z = mid + side * rb;
      const J = w.p(mid + side, 0, 0).map((v, j) => v - w.p(mid, 0, 0)[j]);
      quad(
        out,
        w,
        'wall',
        [
          [border, a, 0],
          [x, a, 0],
          [z, b, 0],
          [border, b, 0],
        ],
        w.normal,
        eroded,
      );
      quad(
        out,
        w,
        'lime',
        [
          [x, a, 0],
          [z, b, 0],
          [z, b, -depth],
          [x, a, -depth],
        ],
        J.map((v) => -v),
        cavity,
      );
      if (lod > 0 && frame > 0) {
        const k = side * frame;
        quad(
          out,
          w,
          'trim',
          [
            [x, a, 0.026],
            [x + k, a, 0.026],
            [z + k, b, 0.026],
            [z, b, 0.026],
          ],
          w.normal,
          C.trim,
        );
      }
    }
  }
  panel(out, 'wall', w, left, right, tall, roof, 0, shell);
  panel(out, 'lime', w, mid - half, mid + half, low, tall, -depth, cavity);
  quad(
    out,
    w,
    'stone',
    [
      [mid - half, low, -depth],
      [mid + half, low, -depth],
      [mid + half, low, 0],
      [mid - half, low, 0],
    ],
    UP,
    C.stone,
  );
}
function relief(out, w, mid, half, low, top, depth, lod, fill) {
  const rows = archRows(low, top - (top - low) * 0.28, top, half, lod);
  for (let i = 1; i < rows.length; i++) {
    const [a, x] = rows[i - 1],
      [b, z] = rows[i];
    quad(
      out,
      w,
      'wall',
      [
        [mid - x, a, depth],
        [mid + x, a, depth],
        [mid + z, b, depth],
        [mid - z, b, depth],
      ],
      w.normal,
      fill,
    );
    if (lod < 2) continue;
    for (const s of [-1, 1]) {
      quad(
        out,
        w,
        'trim',
        [
          [mid + s * x, a, depth + 0.005],
          [mid + s * (x + 0.1), a, depth + 0.005],
          [mid + s * (z + 0.1), b, depth + 0.005],
          [mid + s * z, b, depth + 0.005],
        ],
        w.normal,
        C.trim,
      );
    }
  }
}
function landing(out, w, left, right, base, depth, lod, buried) {
  for (let j = 0; j < 2; j++) {
    const a = (depth * j) / 2,
      b = (depth * (j + 1)) / 2,
      y = base - j * 0.115;
    quad(
      out,
      w,
      'stone',
      [
        [left, y, a],
        [right, y, a],
        [right, y, b],
        [left, y, b],
      ],
      UP,
      C.stone,
    );
    panel(out, 'stone', w, left, right, buried, y, b, C.stone);
    if (lod === 0) continue;
    for (const x of [left, right]) {
      const side = w.p(x + 0.1, 0, 0).map((v, i) => v - w.p(x, 0, 0)[i]);
      quad(
        out,
        w,
        'stone',
        [
          [x, buried, a],
          [x, buried, b],
          [x, y, b],
          [x, y, a],
        ],
        side.map((v) => v * (x === left ? -1 : 1)),
        C.stone,
      );
    }
  }
}
function grille(out, w, u, y, half, height, depth, lod) {
  panel(out, 'grille', w, u - half, u + half, y, y + height, depth, C.dark);
  if (lod < 2) return;
  for (let i = 1; i < 5; i++) {
    const a = mix(u - half, u + half, i / 5);
    panel(out, 'trim', w, a - 0.022, a + 0.022, y, y + height, depth + 0.006, C.mortar);
  }
  for (let i = 1; i < 6; i++) {
    const a = y + (height * i) / 6;
    panel(out, 'trim', w, u - half, u + half, a - 0.018, a + 0.018, depth + 0.006, C.mortar);
  }
}
const walls = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
];
const roof = 11.88;

function subEdge(w, left, right) {
  return { normal: w.normal, length: right - left, p: (a, y, d = 0) => w.p(left + a, y, d) };
}
function cellRows(out, w, y, high, count, lod) {
  const margin = 0.5;
  const band = (high - y) / 2;
  const bay = (w.length - 2 * margin) / count;
  panel(out, 'wall', w, 0, w.length, bottom, y, 0, C.warm);
  if (lod > 0) panel(out, 'trim', w, 0, w.length, y + band - 0.16, y + band + 0.14, 0.058, C.trim);
  for (let level = 0; level < 2; level++) {
    const low = y + band * level;
    const top = low + band;
    panel(out, 'wall', w, 0, margin, low, top, 0, C.wall);
    panel(out, 'wall', w, w.length - margin, w.length, low, top, 0, C.wall);
    for (let i = 0; i < count; i++) {
      const left = margin + bay * i;
      const center = left + bay * 0.5;
      const half = bay * 0.344;
      if (lod === 0) {
        panel(out, 'wall', w, left, left + bay, low, top, 0, C.wall);
        continue;
      }
      if (lod === 1) {
        panel(out, 'wall', w, left, left + bay, low, top, 0, C.wall);
        relief(out, w, center, half, low + 0.29, top - 0.46, 0.006, 0, C.shadow);
      } else {
        const depth = level === 0 ? 1.08 : 0.92;
        vaultedBay(
          out,
          w,
          {
            mid: center,
            half,
            low: low + 0.025,
            spring: low + band * 0.55,
            tall: top - 0.44,
            roof: top,
            left,
            right: left + bay,
            depth,
            cavity: C.lime,
            frame: 0.125,
            shell: C.wall,
          },
          lod,
        );
        panel(out, 'wall', w, left, left + bay, low, low + 0.025, 0, C.wall);
        panel(
          out,
          'wood',
          w,
          center - bay * 0.16,
          center + bay * 0.16,
          low + 0.056,
          low + band * 0.48,
          -depth + 0.016,
          C.timber,
        );
        grille(out, w, center, low + band * 0.54, bay * 0.115, band * 0.22, -depth + 0.02, lod);
        if (lod === 3) {
          panel(
            out,
            'wood',
            w,
            center - 0.034,
            center + 0.034,
            low + 0.08,
            low + band * 0.47,
            -depth + 0.022,
            C.dark,
          );
          panel(
            out,
            'trim',
            w,
            center - bay * 0.17,
            center + bay * 0.17,
            low + band * 0.48,
            low + band * 0.51,
            -depth + 0.028,
            C.trim,
          );
        }
      }
    }
  }
}
function principalPortal(out, w, idx, lod) {
  const east = idx === 1;
  const centre = w.length / 2;
  const wingWidth = east ? 13.1 : 12.4;
  const left = centre - wingWidth / 2;
  const right = centre + wingWidth / 2;
  const y = pads[idx].threshold + (east ? 0.17 : 0.12);
  const high = east ? 15.82 : idx === 2 ? 15.07 : 14.64;
  const depth = east ? 5.7 : 4.55;
  const half = east ? 4.33 : 4.06;
  const cellbase = y;
  cellRows(out, subEdge(w, 0, left), cellbase, roof, 3, lod);
  cellRows(out, subEdge(w, right, w.length), cellbase, roof, 3, lod);
  panel(out, 'stone', w, left, right, bottom, y, 0, C.stone);
  vaultedBay(
    out,
    w,
    {
      mid: centre,
      half,
      low: y,
      spring: y + 7.32,
      tall: high - 3.18,
      roof: high,
      left,
      right,
      depth,
      cavity: C.mortar,
      frame: 0.21,
      shell: C.warm,
    },
    lod,
  );
  const lintel = y + (east ? 3.05 : 2.83);
  panel(out, 'wood', w, centre - 1.05, centre + 1.05, y, lintel, -depth + 0.026, C.timber);
  landing(out, w, centre - 2.75, centre + 2.75, y, 0.98, lod, pads[idx].low - 0.06);
  for (const [edgeU, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const n = w.p(edgeU + sign, 0, 0).map((v, i) => v - w.p(edgeU, 0, 0)[i]);
    quad(
      out,
      w,
      'wall',
      [
        [edgeU, roof, 0],
        [edgeU, roof, -depth - 0.17],
        [edgeU, high, -depth - 0.17],
        [edgeU, high, 0],
      ],
      n,
      C.wall,
    );
  }
  quad(
    out,
    w,
    'wall',
    [
      [left, roof, -depth - 0.17],
      [right, roof, -depth - 0.17],
      [right, high, -depth - 0.17],
      [left, high, -depth - 0.17],
    ],
    w.normal.map((v) => -v),
    C.wall,
  );
  quad(
    out,
    w,
    'trim',
    [
      [left, high, 0],
      [right, high, 0],
      [right, high, -depth - 0.17],
      [left, high, -depth - 0.17],
    ],
    UP,
    C.trim,
  );
  if (lod < 1) return;
  const border = 0.29;
  for (const u of [left + 0.48, right - 0.75]) {
    panel(out, 'trim', w, u, u + border, y + 0.13, high - 0.6, 0.055, C.trim);
    panel(out, 'wall', w, u + 0.19, u + 0.31, y + 0.19, high - 0.59, 0.063, C.shadow);
  }
  panel(out, 'trim', w, left + 0.48, right - 0.48, high - 0.8, high - 0.59, 0.056, C.trim);
  panel(out, 'trim', w, left, right, high - 0.21, high - 0.05, 0.083, C.pale);
  if (lod < 2) return;
  relief(out, w, centre, 1.31, y, lintel + 0.7, -depth + 0.017, lod, C.shadow);
  for (const off of [-0.92, 0.93])
    grille(out, w, centre + off, y + 4.11, 0.29, 1.04, -depth + 0.04, lod);
  panel(
    out,
    'wood',
    w,
    centre - 0.032,
    centre + 0.032,
    y + 0.012,
    lintel - 0.05,
    -depth + 0.034,
    C.dark,
  );
  for (const offset of [-1.03, 1.03])
    panel(
      out,
      'trim',
      w,
      centre + offset - 0.08,
      centre + offset + 0.08,
      y,
      lintel,
      -depth + 0.034,
      C.trim,
    );
  if (lod === 3) {
    for (const u of [left + 1.08, right - 1.08]) {
      relief(out, w, u, 0.41, y + 0.66, y + 3.94, 0.015, lod, C.wall);
      relief(out, w, u, 0.41, high - 5.14, high - 1.52, 0.015, lod, C.wall);
    }
  }
}
function roofAndWalls(out, lod) {
  const sign = areaSign(ring);
  const terrace = walls.flatMap(([a, b], i) => {
    const w = edge(ring[a], ring[b], sign);
    const depth = i === 1 ? 5.88 : 4.73;
    const half = i === 1 ? 4.48 : 4.21;
    const u0 = w.length / 2 - half;
    const u1 = w.length / 2 + half;
    return [
      ring[a],
      ...[
        [u0, 0],
        [u0, -depth],
        [u1, -depth],
        [u1, 0],
      ].map(([u, d]) => {
        const [x, , z] = w.p(u, roof, d);
        return [x, z];
      }),
    ];
  });
  cap(out, 'trim', terrace, roof, C.roof);
  for (const [idx, [a, b]] of walls.entries()) {
    const w = edge(ring[a], ring[b], sign);
    principalPortal(out, w, idx, lod);
    if (lod === 0) continue;
    const offset = Math.max(pads[idx].threshold - 0.39, bottom);
    const width = idx === 1 ? 13.1 : 12.4;
    for (const [a, b] of [
      [0, (w.length - width) / 2],
      [(w.length + width) / 2, w.length],
    ]) {
      panel(out, 'trim', w, a, b, roof - 0.21, roof, 0.017, C.trim);
    }
    for (const u of [0.46, w.length - 0.46]) {
      panel(out, 'wall', w, u - 0.22, u + 0.22, offset, roof - 0.26, 0.061, C.wall);
      if (lod < 2) continue;
      for (const mid of [offset + 2.21, roof - 3.8])
        relief(out, w, u, 0.18, mid - 0.65, mid + 1.06, 0.069, lod, C.mortar);
    }
    if (lod < 2) continue;
    for (let j = 0; j < (lod === 2 ? 9 : 21); j++) {
      const mid = 1 + (((j * 43 + 29 * idx) % 171) / 171) * (w.length - 2);
      const top = offset + 0.22 + ((j * 7 + idx) % 9) * 0.08;
      if (Math.abs(mid - w.length / 2) < 3.1) continue;
      panel(
        out,
        'wall',
        w,
        mid - 0.22,
        mid + 0.29,
        top,
        top + 0.07,
        0.071,
        j % 4 ? C.age : C.redBrick,
      );
    }
  }
}
function dome(out, lod) {
  const radius = 7.62;
  const centre = [-0.3, -0.58];
  const full = [
    [0, 0.924],
    [0.63, 0.997],
    [1.88, 1],
    [2.8, 0.968],
    [3.91, 0.881],
    [4.96, 0.771],
    [6.15, 0.666],
    [7.35, 0.581],
    [8.37, 0.448],
    [9.13, 0.322],
    [9.59, 0.168],
    [9.74, 0],
  ];
  const profile =
    lod === 0
      ? full.filter((_, i) => [0, 2, 5, 8, 11].includes(i))
      : lod === 1
        ? full.filter((_, i) => i % 2 === 0 || i === 11)
        : full;
  const count = [16, 22, 38, 54][lod];
  const y = 12.96;
  block(out, 'trim', centre[0] - 6.9, roof - 0.02, centre[1] - 6.87, 13.8, 1.12, 13.74, C.mortar);
  const p = (a, h, r, f = 0) => {
    const scallop = 1 - (1 + Math.cos(8 * a)) * 0.035 * (1 - h / 9.74);
    const size = radius * r * scallop + f;
    return [centre[0] + size * Math.cos(a), y + h, centre[1] + size * Math.sin(a)];
  };
  for (let i = 1; i < profile.length; i++) {
    const [h, r] = profile[i - 1],
      [v, s] = profile[i];
    for (let j = 0; j < count; j++) {
      const a = (j * Math.PI * 2) / count,
        b = ((j + 1) * Math.PI * 2) / count;
      const n = (a + b) / 2;
      const points = [p(a, h, r), p(b, h, r), p(b, v, s)];
      if (s !== 0) points.push(p(a, v, s));
      face(
        out,
        'wall',
        points,
        [Math.cos(n), 0.16, Math.sin(n)],
        tint(C.top, C.age, ((j * 3 + i * 7) % 13) * 0.027),
      );
    }
  }
  const cuts = [7, 12, 17, 24][lod];
  const height = (t) => 7.85 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - 0.13 * Math.abs(t));
  for (let i = 0; i < 4; i++) {
    const bearing = ((i + 0.5) * Math.PI) / 2;
    const x = Math.cos(bearing),
      z = Math.sin(bearing);
    const n = [x, 0, z];
    const base = y - 0.24;
    const coord = (t, d, top) => {
      const l = 5.52 * t;
      const r = 4.76 + d;
      return [
        centre[0] + x * r - z * l,
        base + height(t) + (top ? 0.39 : -0.32),
        centre[1] + z * r + x * l,
      ];
    };
    for (let c = 0; c < cuts; c++) {
      const u = (2 * c) / cuts - 1,
        v = (2 * (c + 1)) / cuts - 1;
      const lower0 = coord(u, 0.32, false),
        upper0 = coord(u, 0.32, true);
      const lower1 = coord(v, 0.32, false),
        upper1 = coord(v, 0.32, true);
      const rear0 = coord(u, -0.49, true),
        rear1 = coord(v, -0.49, true);
      face(out, 'trim', [lower0, lower1, upper1, upper0], n, tint(C.trim, C.pale, (i % 3) * 0.18));
      if (lod < 2) continue;
      face(out, 'wall', [upper0, upper1, rear1, rear0], UP, C.pale);
      face(
        out,
        'trim',
        [lower0, lower1, coord(v, -0.49, false), coord(u, -0.49, false)],
        [0, -1, 0],
        C.mortar,
      );
    }
  }
  const a = 0.19;
  block(out, 'grille', centre[0] - a * 0.5, y + 9.67, centre[1] - a * 0.5, a, 0.43, a, C.dark);
}
function build(out, lod) {
  const o = inMap(out);
  roofAndWalls(o, lod);
  dome(o, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
