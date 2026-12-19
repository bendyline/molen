import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  cap,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const { plan, front, back, center, base } = site;
const plaster = 'wall',
  stone = 'stone',
  roof = 'roof',
  wood = 'wood',
  glass = 'glass';

const c = palette({
  lime: 'dedbd0',
  wing: 'd2cfc5',
  reveal: 'b9ad92',
  plinth: 'cac7bc',
  inside: 'b9b2a1',
  stone: 'ada692',
  sill: 'b6ac96',
  weather: '918b7a',
  landing: 'bdb4a1',
  mineral: 'c1b695',
  rust: '815850',
  rustLight: '966858',
  rustDark: '644049',
  glass: '566168',
  dark: '393938',
  iron: '53504a',
  tile: 'a67459',
  westTile: 'a16e54',
  rearTile: 'a2674d',
  oldTile: '8f684c',
  clay: '98624a',
  timber: '554738',
});

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.96),
  stone: surface('trim', 'stone_sandstone_raw', 0.94),
  roof: surface('roof', 'tile_ceramic', 0.91),
  wood: surface('trim', 'wood_plain', 0.87),
  glass: surface('trim', 'metal_painted', 0.61, 0.12),
};

const up = [0, 1, 0];
const eave = 15.63,
  terrace = 5.69,
  portalSill = 5.54;
const toWorld = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const block = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const wallFor = (start, end, sign = areaSign(plan)) => {
  const w = edge(start, end, sign);
  return {
    ...w,
    n: w.normal,
    tx: (end[0] - start[0]) / w.length,
    tz: (end[1] - start[1]) / w.length,
  };
};
const q = (out, slot, w, a, b, low, high, depth, color) =>
  face(
    out,
    slot,
    [w.p(a, low, depth), w.p(b, low, depth), w.p(b, high, depth), w.p(a, high, depth)],
    w.n,
    color,
  );
const band = (out, w, a, b, y, h, color) => q(out, stone, w, a, b, y, y + h, 0.079, color);
const prism = (out, slot, outline, y, Y, color, capped = true) => {
  const sign = areaSign(outline);
  for (const [a, b] of pairs(closed(outline))) {
    const wall = wallFor(a, b, sign);
    q(out, slot, wall, 0, wall.length, y, Y, 0, color);
  }
  if (capped) cap(out, slot, outline, Y, color);
};

function window(out, w, u, y, width, height, lod, shutters = false, bars = false) {
  const a = u - width / 2,
    b = u + width / 2,
    Y = y + height;
  if (!lod) {
    q(out, shutters ? wood : glass, w, a, b, y, Y, 0.08, shutters ? c.rust : c.glass);
    return;
  }
  q(out, stone, w, a - 0.105, b + 0.105, y - 0.085, Y + 0.12, 0.028, c.stone);
  q(out, glass, w, a, b, y, Y, 0.087, c.glass);
  q(out, stone, w, a - 0.17, b + 0.17, y - 0.162, y - 0.065, 0.145, c.sill);
  if (shutters) {
    const slat = lod === 3 ? 0.14 : 0.28;
    for (const [l, r] of [
      [a - 0.34, a - 0.018],
      [b + 0.02, b + 0.35],
    ]) {
      q(out, wood, w, l, r, y - 0.01, Y + 0.012, 0.123, c.rust);
      if (lod > 1)
        for (let z = y + 0.12; z < Y - 0.09; z += slat)
          q(out, wood, w, l + 0.05, r - 0.05, z, z + 0.022, 0.129, c.rustDark);
    }
    q(out, stone, w, a - 0.23, b + 0.23, Y + 0.1, Y + 0.24, 0.174, c.weather);
  }
  if (lod > 1) {
    q(out, wood, w, u - 0.033, u + 0.033, y, Y, 0.102, c.rustLight);
    q(out, wood, w, a, b, y + height * 0.51, y + height * 0.51 + 0.037, 0.107, c.rustLight);
  }
  if (bars && lod > 1) {
    const count = lod === 3 ? 5 : 3;
    for (let i = 1; i < count; i++) {
      const z = mix(y, Y, i / count),
        x = mix(a, b, i / count);
      q(out, glass, w, a, b, z - 0.016, z + 0.016, 0.148, c.iron);
      q(out, glass, w, x - 0.016, x + 0.016, y, Y, 0.137, c.dark);
    }
  }
}

function archDoor(out, w, u, y, width, h, lod, color = c.rust) {
  const spring = y + h - width * 0.41;
  const segments = lod > 1 ? 14 : 7;
  q(out, stone, w, u - width * 0.5 - 0.22, u + width * 0.5 + 0.22, y, spring, 0.09, c.weather);
  q(out, wood, w, u - width * 0.5, u + width * 0.5, y, spring, 0.15, color);
  for (let i = 0; i < segments; i++) {
    const points = [i, i + 1].map((j) => (j * Math.PI) / segments);
    const p = (a, r, d) => w.p(u + r * Math.cos(a), spring + r * 0.82 * Math.sin(a), d);
    const r = width * 0.5;
    face(
      out,
      stone,
      [
        p(points[0], r, 0.136),
        p(points[1], r, 0.136),
        p(points[1], r + 0.22, 0.136),
        p(points[0], r + 0.22, 0.136),
      ],
      w.n,
      c.stone,
    );
    face(
      out,
      wood,
      [w.p(u, spring, 0.152), p(points[0], r, 0.152), p(points[1], r, 0.152)],
      w.n,
      color,
    );
  }
}

function baluster(out, x, z, y, h, lod) {
  if (lod < 2)
    return block(out, stone, x - 0.085, x + 0.085, z - 0.085, z + 0.085, y, y + h, c.sill);
  const sides = lod === 3 ? 8 : 4;
  const radii =
    lod === 3
      ? [
          [0, 0.103],
          [0.07, 0.105],
          [0.2, 0.065],
          [0.36, 0.105],
          [0.55, 0.111],
          [0.76, 0.064],
          [0.92, 0.062],
          [1, 0.094],
        ]
      : [
          [0, 0.103],
          [0.2, 0.065],
          [0.5, 0.108],
          [0.82, 0.063],
          [1, 0.094],
        ];
  loft(
    out,
    stone,
    radii.map(([a, r]) =>
      Array.from({ length: sides }, (_, i) => {
        const t = (i * Math.PI * 2) / sides;
        return [x + r * Math.cos(t), y + h * a, z - r * Math.sin(t)];
      }),
    ),
    c.sill,
    { cap: false },
  );
}

function balustrade(out, points, lod, spacing = 0.63) {
  for (const [a, b] of pairs(points)) {
    const height = 0.78;
    if (lod === 0) {
      const n = [b[2] - a[2], 0, a[0] - b[0]];
      for (const sign of [-1, 1])
        face(
          out,
          stone,
          [a, b, [b[0], b[1] + height, b[2]], [a[0], a[1] + height, a[2]]],
          n.map((x) => sign * x),
          c.sill,
        );
      continue;
    }
    beam(out, stone, [a[0], a[1] + height, a[2]], [b[0], b[1] + height, b[2]], 0.2, 0.18, c.sill);
    if (lod > 1)
      beam(out, stone, [a[0], a[1] + 0.04, a[2]], [b[0], b[1] + 0.04, b[2]], 0.18, 0.14, c.weather);
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / spacing));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = mix(a[0], b[0], t),
        z = mix(a[2], b[2], t),
        y = mix(a[1], b[1], t) + 0.08;
      if (lod === 1) {
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const dx = ((b[0] - a[0]) * 0.09) / l,
          dz = ((b[2] - a[2]) * 0.09) / l;
        for (const sign of [-1, 1])
          face(
            out,
            stone,
            [
              [x - dx, y, z - dz],
              [x + dx, y, z + dz],
              [x + dx, y + height - 0.1, z + dz],
              [x - dx, y + height - 0.1, z - dz],
            ],
            [sign * dz, 0, -sign * dx],
            c.sill,
          );
      } else baluster(out, x, z, y, height - 0.1, lod);
    }
  }
}

function loggia(out, w, m, lod) {
  const half = 6.45,
    top = 10.12;
  const left = m - half,
    right = m + half;
  q(out, plaster, w, 0, left, portalSill, eave, 0, c.lime);
  q(out, plaster, w, right, w.length, portalSill, eave, 0, c.lime);
  q(out, plaster, w, left, right, top, eave, 0, c.lime);
  q(out, plaster, w, left, right, portalSill, top, -2.2, c.inside);
  for (const side of [left, right]) {
    const f = [
      w.p(side, portalSill, 0),
      w.p(side, portalSill, -2.2),
      w.p(side, top, -2.2),
      w.p(side, top, 0),
    ];
    face(out, stone, f, [w.tx, 0, w.tz], c.reveal);
  }
  for (const [y, n] of [
    [portalSill, up],
    [top, [0, -1, 0]],
  ])
    face(
      out,
      stone,
      [w.p(left, y, 0), w.p(right, y, 0), w.p(right, y, -2.2), w.p(left, y, -2.2)],
      n,
      c.reveal,
    );
  const room = { ...w, p: (u, y, o = 0) => w.p(u, y, o - 2.18) };
  for (const u of [m - 4.12, m, m + 4.11]) {
    if (u === m) archDoor(out, room, u, portalSill, 1.42, 2.88, lod, c.iron);
    else window(out, room, u, portalSill + 0.63, 1.28, 2.48, lod, false, true);
  }
  for (const u of [left + 0.16, m - 1.91, m + 1.91, right - 0.16]) {
    const a = w.p(u, portalSill, 0),
      b = w.p(u, top + 0.12, 0);
    beam(out, stone, a, b, 0.38, 0.39, c.stone);
    if (lod > 0)
      for (const y of [portalSill + 0.16, top - 0.26, top + 0.05])
        beam(out, stone, w.p(u, y - 0.08, 0), w.p(u, y + 0.08, 0), 0.54, 0.56, c.sill);
  }
  band(out, w, left - 0.14, right + 0.14, top - 0.035, 0.31, c.stone);
  const steps = lod === 0 ? 6 : 14;
  const crest = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i * Math.PI) / steps;
    return [m + 1.74 * Math.cos(a), top + 0.26 + 0.95 * Math.sin(a)];
  });
  for (const [a, b] of pairs(crest)) {
    face(out, stone, [w.p(m, top + 0.26, 0.13), w.p(...a, 0.13), w.p(...b, 0.13)], w.n, c.stone);
    if (lod > 0) beam(out, stone, w.p(...a, 0.2), w.p(...b, 0.2), 0.11, 0.12, c.sill);
  }
  if (lod > 0) {
    beam(out, stone, w.p(m, top + 0.24, 0.37), w.p(m, top + 1.26, 0.37), 0.46, 0.39, c.mineral);
    beam(out, stone, w.p(m, top + 1.1, 0.45), w.p(m, top + 1.43, 0.45), 0.28, 0.3, c.sill);
  }
  for (const d of [-1, 1])
    balustrade(
      out,
      [w.p(m + d * 1.7, portalSill, 0.23), w.p(m + d * half, portalSill, 0.23)],
      lod,
      0.58,
    );
}

function quoins(out, w, u, y, Y, lod) {
  const step = lod > 1 ? 0.68 : 1.35;
  if (lod === 0) {
    q(out, stone, w, u - 0.28, u + 0.28, y, Y, 0.071, c.weather);
    return;
  }
  for (let i = 0, k = y; k < Y; k += step, i++) {
    const side = u < w.length * 0.5 ? 1 : -1;
    const end = u + side * (i % 2 ? 0.69 : 1.01);
    q(
      out,
      stone,
      w,
      Math.min(u, end),
      Math.max(u, end),
      k,
      Math.min(Y, k + step - 0.014),
      0.069,
      i % 3 ? c.stone : c.weather,
    );
  }
}

const westWall = wallFor(plan[11], plan[12]);
const westMid = ((center - plan[11][1]) / (plan[12][1] - plan[11][1])) * westWall.length;
const rearSetback = 3.35;
const northReturn = -27.85,
  southReturn = 19.25;
const northTerrace = [
  [back - rearSetback, plan[3][1]],
  [back, plan[3][1]],
  [back, northReturn],
  [back - rearSetback, northReturn],
];
const southTerrace = [
  [back - rearSetback, southReturn],
  [back, southReturn],
  [back, plan[4][1]],
  [back - rearSetback, plan[4][1]],
];

// The upper floor's south-east corner: on the mapped south wall, set back behind the terrace.
const southCorner = [
  back - rearSetback,
  mix(plan[4][1], plan[5][1], rearSetback / (plan[4][0] - plan[5][0])),
];

function building(out, lod) {
  const full = [
    ...plan.slice(0, 3),
    [back - rearSetback, plan[3][1]],
    [back - rearSetback, northReturn],
    [back, northReturn],
    [back, southReturn],
    [back - rearSetback, southReturn],
    southCorner,
    ...plan.slice(5),
  ];
  // The lower shell keeps the mapped contour. The east corner terraces sit on that shell.
  prism(out, plaster, plan, base, portalSill, c.plinth, false);
  for (const [i, [a, b]] of pairs(closed(full)).entries()) {
    const w = wallFor(a, b);
    const west = i === full.length - 3;
    const eastSide = i === 5;
    if (west) {
      loggia(out, westWall, westMid, lod);
      const u = westMid;
      for (const d of [-18.12, -12.45, 12.54, 18.5]) {
        if (u + d <= 0.4 || u + d >= w.length - 0.4) continue;
        window(out, w, u + d, 1.78, 1.03, 1.79, lod, false, true);
        window(out, w, u + d, 6.48, 1.48, 2.68, lod, true);
        window(out, w, u + d, 10.32, 1.07, 1.43, lod);
      }
      for (const d of [-19.3, -12.6, -6.85, -3.42, 0, 3.47, 6.91, 12.48, 18.8])
        window(out, w, u + d, 13.06, 0.89, 0.95, lod);
      archDoor(out, w, u, Math.max(0.46, site.rearGrade - 3.4), 1.4, 2.38, lod);
      band(out, w, 0, u - 6.45, 5.38, 0.21, c.weather);
      band(out, w, u + 6.45, w.length, 5.38, 0.21, c.weather);
      continue;
    }
    q(out, plaster, w, 0, w.length, portalSill, eave, 0, i % 3 ? c.lime : c.wing);
    if (w.length < 3.75) continue;
    const rows = eastSide
      ? [0.12, 0.26, 0.39, 0.5, 0.62, 0.76, 0.89]
      : w.length >= 9
        ? [0.31, 0.69]
        : [0.5];
    for (const frac of rows) {
      const u = frac * w.length;
      if (eastSide && frac === 0.5) {
        const doorY = site.rearGrade + 0.06;
        archDoor(out, w, u, doorY, 1.64, 2.2, lod, c.rustDark);
        for (const delta of [-1.38, 0, 1.35])
          window(out, w, u + delta, 7.86, 0.83, 2.09, lod, false, true);
        block(
          out,
          stone,
          back,
          back + 0.94,
          (northReturn + southReturn) * 0.5 - 2.45,
          (northReturn + southReturn) * 0.5 + 2.45,
          7.7,
          7.91,
          c.stone,
        );
        balustrade(out, [w.p(u - 2.43, 7.88, 0.9), w.p(u + 2.43, 7.88, 0.9)], lod, 0.48);
      } else {
        window(out, w, u, eastSide ? 4.02 : 1.72, 0.94, 1.42, lod, false, true);
        window(out, w, u, eastSide ? 7.55 : 6.63, 1.35, eastSide ? 2.49 : 2.44, lod, true);
      }
      window(out, w, u, 13.18, 0.87, 0.92, lod);
    }
    band(out, w, 0, w.length, i === 5 ? 6.64 : 5.36, 0.19, c.weather);
    const eastTerraceWall = i === 3 || i === 7;
    if (!eastTerraceWall) {
      quoins(
        out,
        w,
        Math.min(w.length * 0.18, 0.34),
        Math.max(terrace - 0.04, 5.59),
        eave - 0.1,
        lod,
      );
      quoins(
        out,
        w,
        w.length - Math.min(w.length * 0.18, 0.34),
        Math.max(terrace - 0.04, 5.59),
        eave - 0.1,
        lod,
      );
    }
  }
  const lower = wallFor(plan[4], plan[5]);
  window(out, lower, lower.length * 0.5, 1.72, 0.94, 1.42, lod, false, true);
  band(out, lower, 0, wallFor(plan[4], southCorner).length, 5.36, 0.19, c.weather);
  for (const terracePlan of [northTerrace, southTerrace]) {
    prism(out, stone, terracePlan, portalSill, terrace, c.weather);
    balustrade(
      out,
      terracePlan.map(([x, z]) => [x, terrace, z]),
      lod,
      0.61,
    );
  }
  for (const i of [0, 8, 9, 12, 13]) {
    const w = wallFor(plan[i], plan[(i + 1) % plan.length]);
    quoins(out, w, 0.19, base, terrace - 0.04, lod);
    if (w.length > 3) quoins(out, w, w.length - 0.19, base, terrace - 0.04, lod);
  }
}

function stairFlight(out, path, width, lod, supported = false) {
  const n = path.length - 1;
  const rails = [[], []];
  const offsets = path.map((_, i) => {
    const a = path[Math.max(i - 1, 0)],
      b = path[Math.min(i + 1, n)];
    const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return [(b[2] - a[2]) / d, -(b[0] - a[0]) / d];
  });
  const point = (i, d, y) => [path[i][0] + offsets[i][0] * d, y, path[i][2] + offsets[i][1] * d];
  for (let i = 0; i < n; i++) {
    const a = path[i],
      b = path[i + 1],
      next = i + 1;
    const y = a[1];
    const corners = [
      point(i, -width / 2, y),
      point(next, -width / 2, y),
      point(next, width / 2, y),
      point(i, width / 2, y),
    ];
    face(out, stone, corners, up, c.landing);
    face(
      out,
      stone,
      [
        point(next, -width / 2, y),
        point(next, width / 2, y),
        point(next, width / 2, b[1]),
        point(next, -width / 2, b[1]),
      ],
      [b[0] - a[0], 0, b[2] - a[2]],
      c.stone,
    );
    if (i === n - 1) continue;
    for (const [j, s] of [-1, 1].entries()) {
      const side = (s * width) / 2;
      const p = point(i, side, a[1] + 0.085),
        q = point(next, side, b[1] + 0.085);
      if (i === 0) rails[j].push(p);
      rails[j].push(q);
      const floor = supported ? base : b[1] - 0.47;
      face(
        out,
        stone,
        [point(i, side, floor), point(next, side, floor), q, p],
        [offsets[i][0] * s, 0, offsets[i][1] * s],
        c.weather,
      );
    }
  }
  for (const line of rails) {
    const interval = lod > 1 ? 2 : 3;
    const railing = [line[0], ...line.filter((_, i) => i > 0 && i % interval === 0)];
    if (railing.at(-1) !== line.at(-1)) railing.push(line.at(-1));
    balustrade(out, railing, lod, 0.67);
  }
}

function stairs(out, lod) {
  const landingX = front - 9.62,
    landingY = 2.34;
  const landing = [
    [front - 11.35, center - 2.56],
    [front - 8.65, center - 2.56],
    [front - 8.65, center + 2.56],
    [front - 11.35, center + 2.56],
  ];
  prism(out, stone, landing, base, landingY, c.stone);
  if (lod > 0) {
    const w = wallFor(landing[3], landing[0], 1);
    const center = w.length * 0.5;
    const color = c.dark;
    q(out, stone, w, center - 0.93, center + 0.93, 0.31, 1.78, 0.042, c.sill);
    q(out, glass, w, center - 0.7, center + 0.7, 0.47, 1.57, 0.074, color);
    if (lod > 1)
      for (const d of [-0.45, -0.22, 0, 0.22, 0.45])
        q(out, glass, w, center + d, center + d + 0.027, 0.57, 1.53, 0.091, c.iron);
    for (const [, z] of [landing[0], landing[3]]) {
      block(
        out,
        stone,
        front - 11.6,
        front - 11.05,
        z - 0.22,
        z + 0.22,
        landingY - 0.1,
        landingY + 0.89,
        c.stone,
      );
      block(
        out,
        stone,
        front - 11.66,
        front - 10.99,
        z - 0.29,
        z + 0.29,
        landingY + 0.89,
        landingY + 1.02,
        c.sill,
      );
    }
  }
  balustrade(
    out,
    [
      [front - 11.31, landingY, center - 2.56],
      [front - 11.31, landingY, center + 2.56],
    ],
    lod,
    0.68,
  );
  const deck = [
    [-1.18, -1.79],
    [0.23, -1.79],
    [0.23, 1.79],
    [-1.18, 1.79],
  ].map(([x, z]) => [x + front, z + center]);
  prism(out, stone, deck, portalSill - 0.37, portalSill, c.sill);
  const count = [3, 8, 17, 21][lod];
  const central = Array.from({ length: count + 1 }, (_, i) => [
    mix(front - 1.13, front - 8.66, i / count),
    mix(portalSill, landingY, i / count),
    center,
  ]);
  stairFlight(out, central, 3.57, lod);
  for (const [i, s] of [-1, 1].entries()) {
    const flight = Array.from({ length: count + 1 }, (_, t) => {
      const f = t / count;
      const x = mix(landingX, site.stairEnds[i][0], f) - Math.sin(f * Math.PI) * 1.42;
      const y = mix(landingY, site.stairGrades[i] + 0.085, f);
      return [x, y, center + s * mix(2.5, 10.35, f)];
    });
    stairFlight(out, flight, 2.39, lod, true);
  }
}

const ridgeY = 19.48,
  ridgeX = 6.25,
  ridgeNorth = -25.6,
  ridgeSouth = 14.1;
const rw = front - 0.91,
  re = back + 0.94,
  rn = site.north - 0.97,
  rs = site.south + 0.86;
function roofY(x, z) {
  const side = x < ridgeX ? (x - rw) / (ridgeX - rw) : (re - x) / (re - ridgeX);
  const end =
    z < ridgeNorth
      ? (z - rn) / (ridgeNorth - rn)
      : z > ridgeSouth
        ? (rs - z) / (rs - ridgeSouth)
        : 1;
  return mix(eave + 0.16, ridgeY, Math.min(side, end));
}

function roofs(out, lod) {
  const rx = back - rearSetback + 0.79;
  const roofPlan = [
    [rw, rn],
    [rx, rn],
    [rx, northReturn - 0.6],
    [re, northReturn - 0.6],
    [re, southReturn + 0.65],
    [rx, southReturn + 0.65],
    [rx, southCorner[1] + 0.79],
    [rw, rs],
  ];
  const rim = roofPlan.map(([x, z]) => [x, eave + 0.16, z]);
  const [A, B, C, D, E, F, G, H] = rim;
  const P = [ridgeX, ridgeY, ridgeNorth],
    Q = [ridgeX, ridgeY, ridgeSouth];
  const G1 = [re, eave + 0.16, ridgeNorth],
    G2 = [re, eave + 0.16, ridgeSouth];
  for (const [points, color] of [
    [[A, P, Q, H], c.westTile],
    [[A, B, P], c.tile],
    [[B, C, P], c.tile],
    [[C, D, P], c.rearTile],
    [[D, G1, P], c.rearTile],
    [[G1, G2, Q, P], c.rearTile],
    [[G2, E, Q], c.rearTile],
    [[E, F, Q], c.rearTile],
    [[F, G, Q], c.oldTile],
    [[G, H, Q], c.oldTile],
  ])
    face(out, roof, points, up, color);
  soffit(out, roofPlan);
  for (const [[x, y, z], [X, Y, Z]] of pairs(closed(rim))) {
    face(
      out,
      wood,
      [
        [x, eave - 0.02, z],
        [X, eave - 0.02, Z],
        [X, Y, Z],
        [x, y, z],
      ],
      [Z - z, 0, x - X],
      c.timber,
    );
  }
  for (const [xa, za, zb] of [
    [Math.min(plan[13][0], plan[0][0]) - 0.76, rn, -27.76],
    [Math.min(plan[9][0], plan[10][0]) - 0.76, 17.66, rs],
  ]) {
    const rear = rw + 2.2;
    const coords = [
      [xa, eave + 0.13, za],
      [rear, roofY(rear, za) + 0.005, za],
      [rear, roofY(rear, zb) + 0.005, zb],
      [xa, eave + 0.13, zb],
    ];
    const high = [rw + 0.68, eave + 1.08, (za + zb) * 0.5];
    for (const [a, b] of pairs(closed(coords))) face(out, roof, [a, b, high], up, c.westTile);
    soffit(
      out,
      coords.map(([x, , z]) => [x, z]),
    );
    for (const [a, b] of [
      [coords[0], coords[3]],
      [coords[0], coords[1]],
      [coords[2], coords[3]],
    ]) {
      const [x, y, z] = a,
        [X, Y, Z] = b;
      face(
        out,
        wood,
        [
          [x, eave - 0.025, z],
          [X, eave - 0.025, Z],
          [X, Y, Z],
          [x, y, z],
        ],
        [Z - z, 0, x - X],
        c.timber,
      );
      if (lod > 0) beam(out, wood, a, b, 0.17, 0.18, c.timber);
    }
  }
  if (lod > 0) beam(out, roof, P, Q, 0.24, 0.22, c.oldTile);
}

function soffit(out, points) {
  const down = {
    addConvexPolygon(slot, ref, p, n, uv, color) {
      out.addConvexPolygon(
        slot,
        ref,
        [...p].reverse(),
        n.map((v) => -v),
        uv,
        color,
      );
    },
  };
  cap(down, wood, points, eave - 0.017, c.timber);
}

const chimneys = [
  [-8, -32, 1.39, 2.11, 0],
  [-4.2, -31.0, 0.91, 2.58, 2],
  [0.4, -30.22, 1.03, 2.15, 1],
  [5.8, -30.0, 1.45, 2.96, 0],
  [11.76, -28, 1.17, 2.63, 2],
  [16.49, -29.1, 1.44, 2.05, 0],
  [-6.9, -20.9, 0.87, 2.1, 3],
  [-2.67, -19.1, 1.33, 3.12, 0],
  [2.8, -19.8, 1.08, 2.13, 1],
  [10.74, -20.8, 1.15, 1.94, 2],
  [15.84, -20.9, 1.31, 2.4, 0],
  [-4.4, -10.2, 1.22, 2.47, 2],
  [0.08, -8.3, 1.32, 3.15, 0],
  [7.01, -12.35, 0.88, 2.48, 1],
  [12.02, -8.35, 1.41, 2.85, 2],
  [18.1, -10.7, 1, 2.02, 3],
  [-5.9, -0.2, 1.06, 2.24, 1],
  [-0.28, 0.27, 1.3, 2.89, 2],
  [5.3, -1.5, 0.98, 2.73, 0],
  [10.97, 1.6, 1.14, 2.05, 3],
  [16.16, 2.31, 1.32, 2.51, 0],
  [-4.96, 11.87, 1.17, 2.39, 0],
  [0.1, 10.73, 1.18, 2.16, 1],
  [6.6, 10.38, 1.45, 3.01, 2],
  [13.35, 13.02, 1.12, 2.51, 0],
  [17.37, 13.7, 0.95, 2.1, 3],
  [-5.8, 22.53, 1.24, 2.3, 2],
  [-0.85, 22.64, 1.1, 2.52, 0],
  [5.2, 22.3, 1.37, 2.31, 1],
  [11.7, 23.58, 1.43, 2.76, 2],
  [16.6, 24.23, 1.02, 1.97, 0],
];

function chimney(out, lod, x, z, w, h, kind) {
  const centerY = roofY(x, z),
    collar = centerY + h - 0.76,
    top = centerY + h - 0.3;
  const r = w * 0.5,
    k = w * (kind === 1 ? 0.35 : 0.43);
  const r0 = [x - r, x + r, z - k, z + k];
  block(out, stone, ...r0, eave - 0.1, collar, kind === 3 ? c.weather : c.stone);
  if (lod > 0) {
    for (const y of lod === 1 ? [collar - 0.26] : [collar - 0.71, collar - 0.26])
      block(out, roof, x - r - 0.1, x + r + 0.1, z - k - 0.1, z + k + 0.1, y, y + 0.096, c.clay);
    if (lod > 1) {
      for (const side of [-1, 1]) {
        const zz = z + side * (k + 0.009);
        for (let i = 0; i < (kind === 1 ? 2 : 3); i++) {
          const p = x - r * 0.63 + i * r * 0.6;
          face(
            out,
            glass,
            [
              [p, collar - 0.43, zz],
              [p + r * 0.3, collar - 0.43, zz],
              [p + r * 0.3, collar - 0.27, zz],
              [p, collar - 0.27, zz],
            ],
            [0, 0, side],
            c.dark,
          );
        }
      }
    }
  }
  const corners = [
    [x - r - 0.13, collar, z - k - 0.13],
    [x + r + 0.13, collar, z - k - 0.13],
    [x + r + 0.13, collar, z + k + 0.13],
    [x - r - 0.13, collar, z + k + 0.13],
  ];
  if (kind === 3)
    block(
      out,
      stone,
      x - r - 0.16,
      x + r + 0.16,
      z - k - 0.16,
      z + k + 0.16,
      collar - 0.02,
      top - 0.3,
      c.weather,
    );
  else {
    const tall = kind === 0 ? 0.77 : kind === 2 ? 0.5 : 0.24;
    const P = [x - (kind === 1 ? r * 0.54 : 0), top + tall, z],
      Q = [x + (kind === 1 ? r * 0.54 : 0), top + tall, z];
    for (const [i, [a, b]] of pairs(closed(corners)).entries()) {
      const long = i % 2 === 0;
      const points =
        kind === 1 && long ? [a, b, i === 0 ? Q : P, i === 0 ? P : Q] : [a, b, i === 1 ? Q : P];
      face(out, kind === 1 ? roof : stone, points, up, kind === 1 ? c.oldTile : c.mineral);
    }
  }
}

function build(out, lod) {
  const local = {
    addConvexPolygon: (slot, ref, p, n, uv, color) =>
      out.addConvexPolygon(slot, ref, p.map(toWorld), toWorld(n), uv, color),
    addQuad: (slot, ref, p, n, uv, color) =>
      out.addQuad(slot, ref, p.map(toWorld), toWorld(n), uv, color),
    addTriangle: (slot, ref, p, n, uv, color) =>
      out.addTriangle(slot, ref, p.map(toWorld), toWorld(n), uv, color),
  };
  building(local, lod);
  roofs(local, lod);
  stairs(local, lod);
  for (const [i, entry] of chimneys.entries()) {
    if (lod === 0 && (i % 2 === 0 || [1, 9, 19].includes(i))) continue;
    chimney(local, lod, ...entry);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
