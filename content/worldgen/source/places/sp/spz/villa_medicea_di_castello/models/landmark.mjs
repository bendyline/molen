import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const c = palette({
  face: 'd5c9b5',
  cream: 'dcd0bc',
  old: 'c2b49c',
  wear: 'c5beb0',
  shade: 'b7ad9b',
  interior: 'bda990',
  grey: 'aca692',
  stone: 'a19a82',
  fresh: 'b8b09a',
  stoneDark: '80796a',
  dark: '494a44',
  iron: '655e52',
  green: '747c68',
  greenDark: '56604e',
  greenLit: '818876',
  glass: '46514e',
  glare: '929b94',
  faded: 'b6a68c',
  blind: 'aa927d',
  wood: '775d4b',
  oak: '564737',
  lacquer: '8d6d55',
  beam: '4d4436',
  tile: '9d6952',
  tileLit: 'ad795d',
  tileShade: '8b5e4e',
  black: '444539',
});
const plaster = 'plaster',
  stone = 'stone',
  glass = 'glass',
  roof = 'roof',
  wood = 'wood';
export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.94),
  stone: surface('trim', 'stone_sandstone_raw', 0.92),
  roof: surface('roof', 'tile_ceramic', 0.9),
  wood: surface('trim', 'wood_plain', 0.88),
  glass: surface('trim', 'metal_painted', 0.65, 0.12),
};

const outer = site.plan,
  court = site.courtyardPlan;
const [doorX, doorZ] = site.thresholdPlan;
const base = site.base,
  eave = 15.34;
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const wBlock = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const up = [0, 1, 0];
const [a, b, d] = outer.slice(24);
const frontZ = (x) =>
  x < doorX
    ? mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))
    : mix(b[1], d[1], (x - b[0]) / (d[0] - b[0]));
const front = { normal: [0, 0, 1], p: (x, y, offset = 0) => [x, y, frontZ(x) + offset] };
const rect = (x, X, y, Y) => [
  [x, y],
  [X, y],
  [X, Y],
  [x, Y],
];

function flat(out, slot, w, points, depth, color, holes = []) {
  const rings = [points, ...holes],
    vertices = rings.flat(),
    offsets = [];
  let cursor = 0;
  for (const ring of rings) {
    if (cursor) offsets.push(cursor);
    cursor += ring.length;
  }
  const ids = earcut(vertices.flat(), offsets);
  for (let i = 0; i < ids.length; i += 3)
    face(
      out,
      slot,
      ids.slice(i, i + 3).map((k) => w.p(...vertices[k], depth)),
      w.normal,
      color,
    );
}
const panel = (out, slot, w, x, X, y, Y, depth, color) =>
  face(
    out,
    slot,
    [w.p(x, y, depth), w.p(X, y, depth), w.p(X, Y, depth), w.p(x, Y, depth)],
    w.normal,
    color,
  );
function arch(center, half, bottom, spring, head, n) {
  const top = Array.from({ length: n + 1 }, (_, i) => {
    const angle = (i * Math.PI) / n;
    return [center + half * Math.cos(angle), spring + head * Math.sin(angle)];
  });
  return [[center - half, bottom], [center + half, bottom], ...top];
}
function archReveal(out, w, aperture, backDepth, color) {
  for (const [a, b] of pairs([...aperture, aperture[0]]))
    face(
      out,
      stone,
      [w.p(...a, 0), w.p(...b, 0), w.p(...b, backDepth), w.p(...a, backDepth)],
      w.normal,
      color,
    );
}
function metalPane(
  out,
  w,
  u,
  bottom,
  width,
  height,
  lod,
  { barred = false, shutters = false, open = false } = {},
) {
  const a = u - width * 0.5,
    b = u + width * 0.5,
    top = bottom + height;
  if (lod === 0) {
    panel(
      out,
      shutters && !open ? wood : glass,
      w,
      a,
      b,
      bottom,
      top,
      0.075,
      shutters && !open ? c.green : c.glass,
    );
    return;
  }
  panel(out, stone, w, a - 0.16, b + 0.16, bottom - 0.17, top + 0.18, 0.044, c.grey);
  panel(out, glass, w, a, b, bottom, top, 0.079, open ? c.glare : c.glass);
  panel(out, stone, w, a - 0.24, b + 0.23, bottom - 0.19, bottom - 0.08, 0.177, c.fresh);
  if (shutters) {
    const wings = open
      ? [
          [a - 0.32, a - 0.06],
          [b + 0.06, b + 0.32],
        ]
      : [
          [a + 0.06, u - 0.038],
          [u + 0.038, b - 0.06],
        ];
    for (const [x, X] of wings) {
      panel(out, wood, w, x, X, bottom + 0.041, top - 0.053, 0.111, c.green);
      for (const r of [x + 0.046, X - 0.046])
        panel(out, wood, w, r - 0.026, r + 0.026, bottom + 0.05, top - 0.038, 0.123, c.greenLit);
      if (lod > 1)
        for (let y = bottom + 0.15; y < top - 0.12; y += lod === 3 ? 0.16 : 0.3)
          panel(out, wood, w, x + 0.08, X - 0.08, y, y + 0.022, 0.132, c.greenDark);
    }
  }
  if (open || !shutters) panel(out, wood, w, u - 0.053, u + 0.053, bottom, top, 0.104, c.oak);
  if (barred) {
    const step = lod === 1 ? 0.49 : lod === 2 ? 0.31 : 0.21;
    for (let x = a + 0.16; x < b - 0.09; x += step)
      panel(out, glass, w, x - 0.023, x + 0.023, bottom + 0.035, top - 0.052, 0.131, c.iron);
    for (let y = bottom + 0.29; y < top - 0.15; y += step * 1.3)
      panel(out, glass, w, a, b, y - 0.023, y + 0.023, 0.137, c.dark);
  }
  if (lod > 1 && open)
    for (const y of [bottom + 0.6, bottom + 1.4])
      panel(out, wood, w, a, b, y - 0.035, y + 0.035, 0.116, c.wood);
  if (lod > 1 && barred) {
    for (const x of [a + 0.22, b - 0.22])
      panel(out, stone, w, x - 0.12, x + 0.12, bottom - 0.38, bottom - 0.16, 0.184, c.stoneDark);
    panel(out, stone, w, a - 0.23, b + 0.23, top + 0.12, top + 0.26, 0.17, c.fresh);
  }
}
function blindLight(out, w, u, y, lod, index) {
  if (lod === 0) {
    panel(
      out,
      plaster,
      w,
      u - 0.81,
      u + 0.81,
      y + 0.06,
      y + 0.78,
      0.05,
      index < 5 ? c.faded : c.blind,
    );
    return;
  }
  const inactive = index < 5 && index !== 3;
  panel(out, stone, w, u - 1.01, u + 1.01, y - 0.07, y + 0.94, 0.038, c.fresh);
  panel(
    out,
    inactive ? plaster : wood,
    w,
    u - 0.81,
    u + 0.81,
    y + 0.06,
    y + 0.78,
    0.05,
    inactive ? c.faded : c.blind,
  );
  if (lod > 1) {
    panel(
      out,
      plaster,
      w,
      u - 0.675,
      u - 0.12,
      y + 0.09,
      y + 0.72,
      0.061,
      inactive ? c.face : c.wood,
    );
    panel(out, plaster, w, u + 0.12, u + 0.66, y + 0.09, y + 0.72, 0.063, inactive ? c.old : c.oak);
  }
}

function portal(out, lod) {
  const n = [6, 8, 12, 16][lod];
  const aperture = arch(doorX, 1.53, 0.053, 4.05, 1.56, n);
  flat(out, plaster, front, rect(doorX - 2.9, doorX + 2.9, base, eave), 0, c.face, [aperture]);
  archReveal(out, front, aperture, -0.73, c.stoneDark);
  flat(out, wood, front, aperture, -0.73, c.wood);
  const band = arch(doorX, 1.99, 0.053, 4.05, 2.02, n);
  for (let i = 1; i < aperture.length; i++) {
    const j = (i + 1) % aperture.length;
    if (i === 1 || i === aperture.length - 1) continue;
    face(
      out,
      stone,
      [
        front.p(...aperture[i], 0.072),
        front.p(...aperture[j], 0.072),
        front.p(...band[j], 0.255),
        front.p(...band[i], 0.255),
      ],
      front.normal,
      i % 3 === 1 ? c.stone : c.fresh,
    );
  }
  for (const s of [-1, 1]) {
    const a = doorX + s * 1.81,
      from = Math.min(a - s * 0.36, a + s * 0.38),
      to = Math.max(a - s * 0.36, a + s * 0.38);
    const z = frontZ(a);
    wBlock(out, stone, from, to, z - 0.033, z + 0.39, 0.062, 6.24, c.stone);
    if (lod > 0)
      for (let i = 0; i < 11; i++) {
        const y = 0.25 + i * 0.545;
        wBlock(
          out,
          stone,
          from - 0.021,
          to + 0.02,
          z + 0.36,
          z + 0.437,
          y,
          y + 0.46,
          i % 3 === 1 ? c.fresh : c.grey,
        );
      }
  }
  for (const [y, Y, pad, depth, col] of [
    [6.24, 6.53, 2.15, 0.52, c.fresh],
    [6.53, 6.96, 2.02, 0.45, c.stone],
    [6.96, 7.19, 2.2, 0.63, c.fresh],
    [7.19, 7.46, 2.47, 1.0, c.grey],
    [8.38, 8.52, 2.38, 1.03, c.fresh],
  ]) {
    wBlock(out, stone, doorX - pad, doorX + pad, doorZ - 0.13, doorZ + depth, y, Y, col);
  }
  if (lod === 0) panel(out, stone, front, doorX - 2.33, doorX + 2.33, 7.44, 8.39, 0.96, c.grey);
  else {
    const num = lod === 1 ? 9 : lod === 2 ? 15 : 23;
    for (let i = 0; i < num; i++) {
      const x = doorX + mix(-2.22, 2.22, i / (num - 1));
      const z = doorZ + 0.88;
      wBlock(out, stone, x - 0.052, x + 0.052, z - 0.06, z + 0.058, 7.44, 8.4, c.fresh);
      if (lod > 1)
        wBlock(out, stone, x - 0.083, x + 0.083, z - 0.086, z + 0.082, 7.64, 8.13, c.stone);
    }
    for (const s of [-1, 1]) {
      const x = doorX + s * 2.27;
      wBlock(out, stone, x - 0.105, x + 0.105, doorZ, doorZ + 0.96, 7.44, 8.5, c.grey);
      for (const y of [0.65, 2.14, 3.81]) {
        const u = doorX + s * 0.69;
        panel(out, wood, front, u - 0.49, u + 0.49, y, y + 0.64, -0.704, c.lacquer);
      }
    }
    panel(out, wood, front, doorX - 0.029, doorX + 0.029, 0.09, 5.55, -0.695, c.oak);
  }
  wBlock(out, stone, doorX - 1.93, doorX + 1.93, doorZ - 0.04, doorZ + 0.49, 0.013, 0.073, c.grey);
  for (const s of [-1, 1]) {
    const u = doorX + s * 4.23;
    panel(out, stone, front, u - 0.28, u + 0.28, 2.19, 2.84, 0.066, c.stone);
    panel(out, glass, front, u - 0.13, u + 0.13, 3.4, 3.86, 0.145, c.black);
    if (lod > 1)
      beam(out, glass, front.p(u, 3.78, 0.14), front.p(u, 4.06, 0.11), 0.038, 0.05, c.dark);
  }
}

function frontFacade(out, lod) {
  panel(out, plaster, front, a[0], doorX - 2.9, base, eave, 0, c.face);
  panel(out, plaster, front, doorX + 2.9, d[0], base, eave, 0, c.cream);
  portal(out, lod);
  for (const [left, right] of [
    [a[0], doorX - 2.91],
    [doorX + 2.91, d[0]],
  ])
    panel(out, plaster, front, left, right, base, 1.04, 0.018, c.wear);
  const bays = [-43.53, -35.1, -26.92, -20.33, -14.34, doorX, 1.14, 8.96, 16.97, 24.21];
  for (const [j, u] of bays.entries()) {
    metalPane(out, front, u, 9.27, 2.11, 2.93, lod, {
      shutters: true,
      open: [0, 1, 3].includes(j),
    });
    metalPane(out, front, u, 13.85, 1.17, 0.7, lod);
    if (u !== doorX) {
      metalPane(out, front, u, 2.28, 1.78, 2.89, lod, { barred: true });
      blindLight(out, front, u, 6.29, lod, j);
      if (lod > 0) metalPane(out, front, u, 0.45, 1.19, 0.54, lod);
    }
  }
  metalPane(out, front, -39.3, 7.62, 1.07, 2.54, lod, { barred: true });
  metalPane(out, front, -39.3, 2.42, 1.12, 2.66, lod, { barred: true });
  metalPane(out, front, -0.72, 2.66, 0.92, 1.74, lod, { barred: true });
}

function outwardWalls(out, lod) {
  const sign = areaSign(outer);
  for (const [i, [a, b]] of pairs([...outer, outer[0]]).entries()) {
    if (i === 24 || i === 25) continue;
    const w = edge(a, b, sign);
    const col = w.normal[2] < -0.5 ? c.old : c.face;
    panel(out, plaster, w, 0, w.length, base, eave, 0, col);
    if (w.length < 4.1) continue;
    const n = Math.max(1, Math.round(w.length / 7.4));
    for (let j = 0; j < n; j++) {
      if (lod === 0 && j % 2 === 1) continue;
      const u = (w.length * (j + 0.49)) / n;
      metalPane(out, w, u, 9.44, 1.82, 2.64, lod, { shutters: true, open: j % 3 === 1 });
      if (lod > 0 || j % 2 === 0) metalPane(out, w, u, 3.34, 1.52, 2.51, lod, { barred: true });
      if (lod > 1) metalPane(out, w, u, 13.82, 1.06, 0.58, lod);
    }
  }
}

function loggias(out, lod) {
  const sign = -areaSign(court);
  for (const [i, [a, b]] of pairs([...court, court[0]]).entries()) {
    const w = edge(a, b, sign),
      n = i % 2 === 0 ? 0 : 3;
    if (n) {
      const bay = w.length / n;
      const floorY =
        Math.max(site.courtCornerHeights[i], site.courtCornerHeights[(i + 1) % court.length]) +
        0.075;
      const gaps = Array.from({ length: n }, (_, i) =>
        arch(bay * (i + 0.5), bay * 0.39, floorY, floorY + 2.03, 1.3, lod > 1 ? 10 : 4),
      );
      flat(out, plaster, w, rect(0, w.length, base, eave), 0, c.cream, gaps);
      const floor = [
        w.p(0.015, floorY, -2.64),
        w.p(w.length - 0.015, floorY, -2.64),
        w.p(w.length - 0.015, floorY, 0),
        w.p(0.015, floorY, 0),
      ];
      face(out, stone, floor, up, c.grey);
      for (const [j, aperture] of gaps.entries()) {
        archReveal(out, w, aperture, -2.61, c.interior);
        flat(out, plaster, w, aperture, -2.61, c.shade);
        if (lod > 0) {
          const u = bay * (j + 0.5);
          panel(out, wood, w, u - 0.56, u + 0.56, floorY + 0.03, floorY + 2.14, -2.593, c.oak);
          if (i === 3 && j === 1)
            panel(out, stone, w, u - 0.59, u + 0.59, floorY + 2.07, floorY + 2.19, -2.555, c.fresh);
          const pier = u - bay * 0.4;
          panel(
            out,
            stone,
            w,
            pier - 0.13,
            pier + 0.13,
            floorY + 0.01,
            floorY + 2.01,
            0.063,
            c.grey,
          );
          panel(
            out,
            stone,
            w,
            pier - 0.25,
            pier + 0.24,
            floorY + 1.92,
            floorY + 2.1,
            0.126,
            c.stone,
          );
        }
      }
      for (let j = 0; j < n; j++) {
        const u = bay * (j + 0.5);
        if (j === 1) {
          metalPane(out, w, u, 8.64, 1.54, 2.91, lod, { open: true });
          continue;
        }
        const steps = lod > 1 ? 10 : 4;
        flat(out, stone, w, arch(u, 0.72, 8.48, 10.75, 0.95, steps), 0.038, c.grey);
        flat(out, glass, w, arch(u, 0.55, 8.62, 10.75, 0.75, steps), 0.073, c.glass);
        if (lod > 0) {
          panel(out, wood, w, u - 0.037, u + 0.037, 8.65, 11.37, 0.102, c.oak);
          panel(out, stone, w, u - 0.78, u + 0.78, 8.43, 8.6, 0.124, c.fresh);
        }
      }
      if (lod > 0)
        for (let j = 0; j < 4; j++)
          metalPane(out, w, (w.length * (j + 0.5)) / 4, 13.85, 0.99, 0.57, lod);
    } else {
      panel(out, plaster, w, 0, w.length, base, eave, 0, c.cream);
      const n = lod === 0 ? 3 : 4;
      for (let j = 0; j < n; j++) {
        const u = (w.length * (j + 0.5)) / n;
        metalPane(out, w, u, 8.93, 1.43, 2.88, lod, { open: true });
        if (lod > 0) metalPane(out, w, u, 3.28, 1.3, 2.77, lod, { barred: true });
      }
    }
  }
}

function hip(out, s, lod, col = c.tile) {
  const [x, X, z, Z, y, rise] = s,
    cx = (x + X) * 0.5,
    cz = (z + Z) * 0.5;
  const a = [x, y, z],
    b = [X, y, z],
    d = [X, y, Z],
    e = [x, y, Z];
  const longX = X - x >= Z - z;
  const high = longX
    ? [
        [mix(x, cx, 0.455), y + rise, cz],
        [mix(X, cx, 0.455), y + rise, cz],
      ]
    : [
        [cx, y + rise, mix(z, cz, 0.46)],
        [cx, y + rise, mix(Z, cz, 0.46)],
      ];
  const sides = longX
    ? [
        [a, b, high[1], high[0]],
        [b, d, high[1]],
        [d, e, high[0], high[1]],
        [e, a, high[0]],
      ]
    : [
        [a, b, high[0]],
        [b, d, high[1], high[0]],
        [d, e, high[1]],
        [e, a, high[0], high[1]],
      ];
  for (const [i, points] of sides.entries())
    face(out, roof, points, up, i === 0 ? c.tileShade : col);
  if (lod > 0) beam(out, roof, high[0], high[1], 0.19, 0.2, c.tileLit);
}

function roofscape(out, lod) {
  const points = [...outer, ...court],
    ids = earcut(points.flat(), [outer.length]);
  for (let i = 0; i < ids.length; i += 3)
    face(
      out,
      roof,
      ids.slice(i, i + 3).map((id) => [points[id][0], eave, points[id][1]]),
      up,
      c.tile,
    );
  for (const [s, col] of [
    [[-48.03, 26.58, -14.65, -5.98, 15.36, 1.74], c.tile],
    [[-41.89, -24.18, -6.2, 5.68, 15.43, 1.38], c.tileLit],
    [[-4.35, 2.09, -6.02, 7.47, 15.45, 1.39], c.tile],
    [[3.32, 19.08, -13.7, -7.08, 17.28, 1.24], c.tileLit],
  ]) {
    if (s[4] > 16)
      wBlock(out, plaster, s[0] + 0.02, s[1] - 0.02, s[2] + 0.02, s[3] - 0.02, 15.46, s[4], c.old);
    hip(out, s, lod, col);
  }
  const stations = [
    [-47.12, 6.13],
    [-43.7, 5.24],
    [-7.331, 4.67],
    [2.18, 7.99],
    [2.99, 9.97],
    [6.36, 9.97],
    [6.48, 8.04],
    [21.9, 8.06],
    [22.15, 6.82],
    [24.45, 6.83],
    [27.06, 6.89],
  ];
  const section = ([x, z]) => {
    const front = frontZ(x) - 0.065;
    const hip = Math.min(1, (x + 47.16) / 4, (27.15 - x) / 3.4);
    return [
      [x, eave + 0.024, z],
      [x, eave + 0.08 + Math.max(0, hip) * 1.79, (z + front) * 0.5],
      [x, eave + 0.028, front],
    ];
  };
  for (const [a, b] of pairs(stations.map(section))) {
    face(out, roof, [a[0], b[0], b[1]], up, c.tileShade);
    face(out, roof, [a[0], b[1], a[1]], up, c.tileShade);
    face(out, roof, [a[2], b[2], b[1]], up, c.tileLit);
    face(out, roof, [a[2], b[1], a[1]], up, c.tileLit);
    if (lod > 0) beam(out, roof, a[1], b[1], 0.136, 0.133, c.tile);
  }
  const sign = areaSign(outer);
  for (const [a, b] of pairs([...outer, outer[0]])) {
    const w = edge(a, b, sign),
      reach = 0.34;
    panel(out, wood, w, 0, w.length, eave - 0.13, eave + 0.075, reach, c.beam);
    for (const [y, n] of lod === 0
      ? [[eave - 0.13, [0, -1, 0]]]
      : [
          [eave - 0.13, [0, -1, 0]],
          [eave + 0.075, up],
        ])
      face(
        out,
        wood,
        [w.p(0, y, 0), w.p(w.length, y, 0), w.p(w.length, y, reach), w.p(0, y, reach)],
        n,
        c.beam,
      );
    if (lod > 1)
      for (let u = 0.33; u < w.length - 0.22; u += lod === 3 ? 0.69 : 1.43)
        beam(
          out,
          wood,
          w.p(u, eave - 0.28, 0.32),
          w.p(u, eave - 0.08, -0.19),
          0.079,
          0.103,
          c.beam,
        );
  }
  for (const [x, z, y, h] of [
    [-31.6, 10.16, 16.43, 1.07],
    [-18.67, 7.9, 16.37, 1.46],
    [-10, 10.3, 16.64, 1.95],
    [-3.62, 11.81, 16.47, 1.14],
    [5.9, 10.5, 16.52, 1.49],
    [21.46, 11.54, 16.22, 1.88],
  ]) {
    wBlock(out, plaster, x - 0.21, x + 0.21, z - 0.21, z + 0.23, y - 0.65, y + h, c.grey);
    wBlock(
      out,
      roof,
      x - 0.32,
      x + 0.32,
      z - 0.32,
      z + 0.34,
      y + h - 0.13,
      y + h + 0.02,
      c.tileShade,
    );
    if (lod > 0)
      wBlock(
        out,
        glass,
        x - 0.11,
        x + 0.11,
        z + 0.229,
        z + 0.244,
        y + h - 0.38,
        y + h - 0.2,
        c.dark,
      );
  }
}

function rotate(out) {
  return {
    addConvexPolygon(slot, ref, p, n, uv, c) {
      out.addConvexPolygon(slot, ref, p.map(world), world(n), uv, c);
    },
    addQuad(slot, ref, p, n, uv, c) {
      out.addQuad(slot, ref, p.map(world), world(n), uv, c);
    },
    addTriangle(slot, ref, p, n, uv, c) {
      out.addTriangle(slot, ref, p.map(world), world(n), uv, c);
    },
  };
}
function build(builder, lod) {
  const out = rotate(builder);
  frontFacade(out, lod);
  outwardWalls(out, lod);
  loggias(out, lod);
  roofscape(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
