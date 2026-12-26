/** The Museum of Old and New Art on Berriedale's Derwent peninsula. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  poly,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const read = (file) => JSON.parse(fs.readFileSync(new URL('../' + file, import.meta.url)));
const plan = read('plan-controls.json');
const frame = read('map-frame.json');
const [originalMuseum, entrance, pharos, roundHouse] = frame.geometry.polygons;
const [pierEnd, stairTop] = frame.features.find((f) => f.id === 'way/393280240').points;
const [pierStart, outerPier] = frame.features.find((f) => f.id === 'way/148015924').points;
const d = plan.dimensions;

const surfaces = {
  rust: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.91, metallic: 0.15 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.12 },
};
const c = Object.fromEntries(
  Object.entries({
    rust: '845035',
    darkRust: '6f4230',
    warmRust: '8d5136',
    concrete: '95978e',
    shadow: '545750',
    nearGround: '998974',
    roof: '817d64',
    green: '889367',
    cream: 'e5dfd0',
    stone: 'b0a18b',
    glass: '465e65',
    iron: 'cbc9bd',
    gray: '9da5a3',
    black: '413c35',
  }).map(([key, hex]) => [key, rgb(hex)]),
);
const mix = (a, b, t) => a + (b - a) * t;
const atY = ([x, z], y) => [x, y, z];

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(...points), color);
}
function mass(out, surface, outline, lower, upper, color) {
  const base = new MeshBufferBuilder();
  poly(base, surface, outline, lower, upper, color);
  const mesh = base.finalize();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const points = Array.from(mesh.indices.slice(i, i + 3), (j) =>
      Array.from(mesh.positions.slice(j * 3, j * 3 + 3)),
    );
    out.addTriangle(
      surface,
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, , z]) => [x, z]),
      color,
    );
  }
}
function edge(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return {
    length,
    at: (u, y, v = 0) => [a[0] + (dx * u + dz * v) / length, y, a[1] + (dz * u - dx * v) / length],
  };
}
function foundation(out, surface, f, lo, hi, y0, y1, lowRelief, highRelief, color) {
  const q = [
    f.at(lo, y0, lowRelief),
    f.at(hi, y0, lowRelief),
    f.at(hi, y0, highRelief),
    f.at(lo, y0, highRelief),
  ];
  const p = q.map(([x, , z]) => [x, y1, z]);
  face(out, surface, [...q].reverse(), color);
  face(out, surface, p, color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, surface, [q[i], q[j], p[j], p[i]], color);
  }
}
function panel(out, surface, f, lo, hi, y0, y1, v, color) {
  face(out, surface, [f.at(hi, y0, v), f.at(lo, y0, v), f.at(lo, y1, v), f.at(hi, y1, v)], color);
}

const terrace = [
  ...originalMuseum.slice(2, 12),
  [86.6, -5.9],
  [stairTop[0] - 1, -7.65],
  [stairTop[0] - 1, -14.55],
  [82.9, -13.88],
  originalMuseum[0],
  originalMuseum[1],
];
const mainGlazingEdges = [
  { index: 8, left: 0.055, right: 0.852, top: 0.76, inset: 1.4 },
  { index: 9, left: 0.052, right: 0.95, top: 0.88, inset: 1.3 },
  { index: 10, left: 0.119, right: 0.888, top: 0.8, inset: 1.3 },
];

function concreteGrille(out, walls, data, level) {
  const index = data.index;
  // Traverse from east to west, with relief facing toward the water.
  const f = edge(walls[index + 1], walls[index]);
  const lo = f.length * data.left,
    hi = f.length * data.right;
  const lower = d.mainWallToeY + 0.47,
    upper = d.mainTerraceY * data.top;
  const narrow = data.inset;
  const p = (u, row, offset = 0) =>
    f.at(
      mix(lo + narrow * (1 - row), hi - narrow * (1 - row), u),
      mix(lower, upper, row),
      offset + 0.065,
    );
  const field = (surface, a, b, from, to, offset, color) => {
    face(
      out,
      surface,
      [p(b, from, offset), p(a, from, offset), p(a, to, offset), p(b, to, offset)],
      color,
    );
  };
  field('concrete', 0, 1, 0, 1, 0, level < 2 ? c.concrete : c.shadow);
  if (level === 0) return;
  const rows = [0, 5, 9, 11][level],
    columns = Math.round((hi - lo) / [1, 2.75, 1.45, 0.93][level]);
  const band = 0.14 / rows;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    field('concrete', 0, 1, Math.max(0, t - band), Math.min(1, t + band), 0.105, c.concrete);
  }
  const stile = 0.11 / columns;
  for (let j = 0; j <= columns; j++) {
    const t = j / columns;
    field('concrete', Math.max(0, t - stile), Math.min(1, t + stile), 0, 1, 0.14, c.concrete);
  }
  for (const t of [0, 1]) {
    const pos = t ? 1 - 0.45 / columns : 0;
    field('concrete', pos, pos + 0.45 / columns, 0, 1, 0.17, c.concrete);
  }
}

function steelWedges(out, level) {
  for (const [index, patch] of [
    [8, [0.64, 0.94]],
    [9, [0.0, 0.13]],
    [10, [0.33, 0.5]],
    [11, [0.07, 0.93]],
  ]) {
    const f = edge(originalMuseum[index + 1], originalMuseum[index]);
    const low = f.length * patch[0],
      high = f.length * patch[1];
    const height = d.mainTerraceY - (index === 11 ? 2.07 : 0.41);
    const flare = Math.min(3.4, (high - low) * 0.31);
    const toe = d.mainWallToeY;
    face(
      out,
      'rust',
      [
        f.at(high + flare, toe, 0.61),
        f.at(low - flare, toe, 0.68),
        f.at(low, height, 0.4),
        f.at(high, height, 0.42),
      ],
      index % 2 ? c.warmRust : c.rust,
    );
    if (level < 2) continue;
    for (let j = 1; j < 4; j++) {
      const t = j / 4;
      const base = mix(low - flare, high + flare, t),
        top = mix(low, high, t);
      face(
        out,
        'rust',
        [
          f.at(base + 0.044, toe, 0.74),
          f.at(base - 0.048, toe, 0.74),
          f.at(top - 0.044, height, 0.465),
          f.at(top + 0.044, height, 0.465),
        ],
        c.darkRust,
      );
    }
  }
}

function excavatedMuseum(out, level) {
  mass(out, 'rust', terrace, d.underwaterFoundationY, d.mainTerraceY, c.rust);
  mass(out, 'roof', terrace, d.mainTerraceY - 0.06, d.mainTerraceY + 0.08, c.roof);
  mass(
    out,
    'roof',
    [
      [-45, -38],
      [19, -38],
      [36, -31],
      [42, -18],
      [25, -8],
      [-24, -11],
      [-44, -19],
    ],
    d.mainTerraceY + 0.08,
    d.mainTerraceY + 0.19,
    c.green,
  );
  mass(
    out,
    'roof',
    [
      [-22, 1],
      [1, -4],
      [29, -3],
      [49, 6],
      [69, 7],
      [73, 12],
      [41, 20],
      [6, 13],
      [-25, 12],
    ],
    d.mainTerraceY + 0.08,
    d.mainTerraceY + 0.21,
    c.green,
  );
  for (const data of mainGlazingEdges) concreteGrille(out, originalMuseum, data, level);
  steelWedges(out, level);
  const f = edge(originalMuseum[9], originalMuseum[8]);
  foundation(out, 'rust', f, 31, 53, d.underwaterFoundationY, 4.5, 0.03, 4.1, c.warmRust);
  foundation(out, 'concrete', f, 31, 53, 4.49, 4.73, 0.03, 4.18, c.concrete);

  const southBank = [
    originalMuseum[11],
    originalMuseum[12],
    [106.2, -2.8],
    [106.0, -6.3],
    [92.4, -6.1],
    [86.4, -5.2],
  ];
  const northBank = [
    [90, -19.0],
    [114.4, -18.55],
    [116.9, -12.4],
    [109.1, -12.2],
    [98.4, -12.66],
    [89.8, -13.82],
  ];
  mass(out, 'stone', southBank, d.underwaterFoundationY, d.eastShoulderCapY - 2.8, c.nearGround);
  mass(out, 'stone', northBank, d.underwaterFoundationY, d.eastShoulderCapY - 3.1, c.nearGround);
  box(out, 'concrete', [108.7, -2.1, -7.85], [115.0, 2.35, -3.25], c.gray);
  box(out, 'roof', [108.54, 2.31, -8.02], [115.18, 2.56, -3.08], c.gray);
}

function reception(out, level) {
  mass(out, 'plaster', entrance, d.mainTerraceY, d.entryWallY, c.cream);
  mass(out, 'roof', entrance, d.entryWallY - 0.04, d.entryRoofY, c.stone);
  const corners = [entrance[0], entrance[1], entrance[2], entrance[3], ...entrance.slice(4)];
  for (const i of [0, 1, 4, 5, 6, 7, 8]) {
    const f = edge(corners[i], corners[(i + 1) % corners.length]);
    if (f.length < 3.0) continue;
    const gutter = 0.31;
    panel(
      out,
      'glass',
      f,
      gutter,
      f.length - gutter,
      d.mainTerraceY + 0.65,
      d.entryWallY - 0.4,
      0.031,
      c.glass,
    );
    if (level === 0) continue;
    const count = Math.ceil(f.length / (level === 1 ? 4.2 : 2.58));
    for (let j = 1; j < count; j++) {
      const t = (f.length * j) / count;
      panel(
        out,
        'iron',
        f,
        t - 0.053,
        t + 0.053,
        d.mainTerraceY + 0.65,
        d.entryWallY - 0.41,
        0.045,
        c.black,
      );
    }
  }
  box(
    out,
    'concrete',
    [47.2, d.mainTerraceY + 0.1, -10],
    [50.8, d.mainTerraceY + 5.8, -6.5],
    c.stone,
  );
  if (level > 0)
    box(
      out,
      'iron',
      [47.03, d.mainTerraceY + 5.7, -10.16],
      [50.94, d.mainTerraceY + 5.99, -6.36],
      c.black,
    );
}

/**
 * The Pharos wing: a ribbed concrete vault whose legs stand in the water, and the rusted steel hall
 * beside and behind it. The mapped outline is 22 m wide up to z = 35.5 (the hall) and 18.4 m wide
 * beyond (the vault). Heights were read from two photographs with that outline as the scale.
 */
const vault = {
  x: (pharos[5][0] + pharos[6][0]) / 2,
  half: (pharos[5][0] - pharos[6][0]) / 2,
  north: pharos[5][1] - 17.1,
  south: pharos[5][1],
};
// Half width and height of the outer face, as parts of the half span and of the ridge height.
const vaultCurve = [
  [1, 0],
  [0.93, 0.153],
  [0.64, 0.465],
  [0.42, 0.756],
  [0.25, 0.9],
  [0.11, 0.97],
  [0, 1],
];
function pharosWing(out, level) {
  const ridge = d.pharosRidgeY - d.waterLevelY;
  const section = [...vaultCurve.map(([u, v]) => [-u, v]), ...vaultCurve.slice(0, -1).reverse()];
  // Push each point of the section inward along its own normal to give the shell its thickness.
  const at = (i, inset) => {
    const [u, v] = section[i];
    const a = section[Math.max(0, i - 1)],
      b = section[Math.min(section.length - 1, i + 1)];
    const dx = (b[0] - a[0]) * vault.half,
      dy = (b[1] - a[1]) * ridge,
      length = Math.hypot(dx, dy);
    return [
      vault.x + u * vault.half + (dy / length) * inset,
      d.waterLevelY + v * ridge - (dx / length) * inset,
    ];
  };
  const last = section.length - 1;
  const strip = (z0, z1, from, to, inset0, inset1, color) => {
    for (let i = from; i < to; i++) {
      const p = [at(i, inset0), at(i + 1, inset0), at(i + 1, inset1), at(i, inset1)];
      face(
        out,
        'concrete',
        [
          [p[0][0], p[0][1], z0],
          [p[1][0], p[1][1], z0],
          [p[2][0], p[2][1], z1],
          [p[3][0], p[3][1], z1],
        ],
        color,
      );
    }
  };
  const thickness = 0.85,
    ribs = [1, 4, 11, 11][level],
    pitch = (vault.south - vault.north) / ribs,
    bay = (vault.south - vault.north) / 11,
    relief = level < 2 ? 0 : 0.2,
    shade = level < 2 ? 0 : 0.17;
  for (let j = 0; j < ribs; j++) {
    const z0 = vault.north + pitch * j,
      z1 = z0 + pitch;
    if (shade) {
      strip(z0, z0 + shade, 1, last - 1, relief, 0, c.shadow);
      strip(z1 - shade, z1, 1, last - 1, 0, relief, c.concrete);
    }
    strip(z0 + shade, z1 - shade, 1, last - 1, 0, 0, c.concrete);
  }
  strip(vault.north, vault.south, 1, last - 1, thickness, thickness, c.shadow);
  // The two end faces, and the front legs that go down into the water.
  for (const [z, from, to] of [
    [vault.south, 0, last],
    [vault.north, 1, last - 1],
  ])
    strip(z, z, from, to, 0, thickness, c.concrete);
  const toe = at(1, 0)[1];
  for (const side of [-1, 1]) {
    const x = (inset, low) => vault.x + side * ((low ? 1 : vaultCurve[1][0]) * vault.half - inset);
    const leg = [
      [x(0, true), d.underwaterFoundationY],
      [x(0, false), toe],
      [x(thickness, false), toe],
      [x(thickness, true), d.underwaterFoundationY],
    ];
    for (let i = 0; i < 4; i++) {
      const a = leg[i],
        b = leg[(i + 1) % 4];
      face(
        out,
        'concrete',
        [
          [...a, vault.south - bay],
          [...b, vault.south - bay],
          [...b, vault.south],
          [...a, vault.south],
        ],
        c.concrete,
      );
    }
    for (const z of [vault.south - bay, vault.south])
      face(
        out,
        'concrete',
        leg.map((q) => [...q, z]),
        c.concrete,
      );
    // Behind the front bay each side stands on a wall set back under the shell.
    const wall = [x(1.35, false), x(0.75, false)].sort((a, b) => a - b);
    box(
      out,
      'concrete',
      [wall[0], d.underwaterFoundationY, vault.north],
      [wall[1], toe + 0.55, vault.south - bay],
      c.gray,
    );
  }
  // Floor slab and the glass wall set back behind the front rib.
  const halfAt = (y) => {
    const v = (y - d.waterLevelY) / ridge;
    const i = vaultCurve.findIndex(([, w]) => w >= v);
    const [u0, v0] = vaultCurve[i - 1],
      [u1, v1] = vaultCurve[i];
    return mix(u0, u1, (v - v0) / (v1 - v0)) * vault.half - thickness;
  };
  const floor = halfAt(d.pharosFootY) + 0.25;
  box(
    out,
    'concrete',
    [vault.x - floor, d.pharosFootY - 0.62, vault.north],
    [vault.x + floor, d.pharosFootY, vault.south - 0.5],
    c.gray,
  );
  const pane = vault.south - bay * 1.1;
  const levels = [d.pharosFootY, ...vaultCurve.slice(2, 5).map(([, v]) => d.waterLevelY + v * ridge)];
  for (let i = 0; i + 1 < levels.length; i++) {
    const [y0, y1] = [levels[i], levels[i + 1] - (i + 2 === levels.length ? 0.55 : 0)];
    const [w0, w1] = [halfAt(y0) + 0.2, Math.max(0.2, halfAt(levels[i + 1]) + 0.2)];
    for (const [z, flip] of [
      [pane, 1],
      [pane - 0.06, -1],
    ])
      face(
        out,
        'glass',
        [
          [vault.x - flip * w0, y0, z],
          [vault.x + flip * w0, y0, z],
          [vault.x + flip * w1, y1, z],
          [vault.x - flip * w1, y1, z],
        ],
        c.glass,
      );
  }
  if (level > 1) {
    for (const v of [0.4, 0.56, 0.7, 0.83]) {
      const y = d.waterLevelY + v * ridge,
        w = halfAt(y) + 0.1;
      box(out, 'iron', [vault.x - w, y - 0.05, pane], [vault.x + w, y + 0.05, pane + 0.1], c.iron);
    }
    box(
      out,
      'iron',
      [vault.x - 0.05, d.pharosFootY, pane],
      [vault.x + 0.05, d.waterLevelY + 0.86 * ridge, pane + 0.1],
      c.iron,
    );
  }
  // The steel hall: beside the vault on the west, and over the full width north of it.
  const west = pharos[8],
    northWest = pharos[9],
    east = mix(vault.x, vault.x - vault.half, 0.42);
  const hall = [
    pharos[0],
    pharos[1],
    pharos[2],
    [pharos[3][0], vault.north + 0.6],
    [east, vault.north + 0.6],
    [east, west[1]],
    west,
    northWest,
  ];
  mass(out, 'rust', hall, d.pharosHallFootY, d.pharosRoofY, c.darkRust);
  mass(out, 'roof', hall, d.pharosRoofY - 0.05, d.pharosRoofY + 0.12, c.black);
  // It hangs over the shore on a base set back from its walls.
  mass(
    out,
    'concrete',
    [
      [pharos[0][0] + 3.2, pharos[0][1] + 1.5],
      [pharos[2][0] - 1.4, pharos[2][1] - 9],
      [pharos[2][0] - 1.4, vault.north - 0.5],
      [northWest[0] + 2.4, vault.north - 0.5],
    ],
    d.underwaterFoundationY,
    d.pharosHallFootY + 0.05,
    c.shadow,
  );
  const f = edge(west, northWest);
  const lo = 1.4,
    hi = 11.3;
  const y0 = d.pharosHallFootY + 0.7,
    y1 = d.pharosRoofY - 2.15;
  panel(out, 'glass', f, lo, hi, y0, y1, 0.04, c.glass);
  if (level > 0) {
    for (const y of [y1 - 0.55, y1 - 1.75, y1 - 2.75])
      panel(out, 'rust', f, lo, hi, y - 0.24, y + 0.24, 0.09, c.darkRust);
    for (const t of level < 2 ? [0.5] : [0.25, 0.5, 0.75]) {
      const u = mix(lo, hi, t);
      panel(out, 'iron', f, u - 0.05, u + 0.05, y0, y1 - 3, 0.07, c.black);
    }
  }
  const end = edge([east, west[1]], west);
  panel(out, 'glass', end, 0.35, end.length - 0.45, y0, y1, 0.04, c.glass);
}

function secondaryVolumes(out, level) {
  pharosWing(out, level);
  mass(out, 'stone', roundHouse, d.roundHouseFoundationY, d.roundHouseRoofY, c.stone);
  mass(out, 'roof', roundHouse, d.roundHouseRoofY - 0.06, d.roundHouseRoofY + 0.16, c.roof);
  for (const i of [0, 1, 2, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]) {
    const f = edge(roundHouse[i], roundHouse[(i + 1) % roundHouse.length]);
    panel(
      out,
      'glass',
      f,
      0.09,
      f.length - 0.09,
      d.roundHouseFootY + 1.41,
      d.roundHouseRoofY - 0.41,
      0.039,
      c.glass,
    );
  }
}

const stepSlope = [
  [0, -1.7],
  [0.22, 2.55],
  [0.41, 4.52],
  [0.64, 10.15],
  [0.81, 13.88],
  [1, 14.95],
];
function stairY(t) {
  const j = Math.max(
    1,
    stepSlope.findIndex(([end]) => end >= t),
  );
  const [low, base] = stepSlope[j - 1],
    [high, top] = stepSlope[j];
  return mix(base, top, (t - low) / (high - low));
}
function ferryApproach(out, level) {
  const stairs = edge(pierEnd, stairTop);
  const half = d.stairsWidth * 0.5;
  const n = [5, 24, 60, 90][level],
    tread = stairs.length / n;
  for (let j = 0; j < n; j++) {
    const lo = tread * j,
      hi = tread * (j + 1),
      y0 = stairY(j / n),
      y1 = stairY((j + 1) / n);
    foundation(
      out,
      'concrete',
      stairs,
      lo,
      hi - 0.004,
      y0 - 0.35,
      y1,
      -half,
      half,
      j % 7 === 0 ? c.stone : c.concrete,
    );
  }
  const pier = edge(pierStart, outerPier);
  const landing = d.bottomStairY + 0.045;
  foundation(out, 'concrete', pier, 0, pier.length, landing - 0.37, landing, -half, half, c.gray);
  for (const j of [0.19, 0.61, 0.89]) {
    const u = pier.length * j;
    foundation(
      out,
      'concrete',
      pier,
      u - 0.37,
      u + 0.37,
      d.underwaterFoundationY,
      landing,
      -half + 0.15,
      half - 0.15,
      c.gray,
    );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    for (let j = 0; j + 1 < stepSlope.length; j++) {
      const a = stepSlope[j],
        b = stepSlope[j + 1];
      beam(
        out,
        'iron',
        stairs.at(a[0] * stairs.length, a[1] + 1.06, side * half),
        stairs.at(b[0] * stairs.length, b[1] + 1.06, side * half),
        0.096,
        0.096,
        c.iron,
      );
    }
    beam(
      out,
      'iron',
      pier.at(0, landing + 1.07, side * half),
      pier.at(pier.length, landing + 1.07, side * half),
      0.12,
      0.12,
      c.iron,
    );
    const dividers = level === 1 ? 8 : 17;
    for (let j = 0; j <= dividers; j++) {
      const q = j / dividers,
        u = q * pier.length,
        y = stairY(q);
      const post = (u * stairs.length) / pier.length;
      beam(
        out,
        'iron',
        stairs.at(post, y - 0.12, side * half),
        stairs.at(post, y + 1.08, side * half),
        0.089,
        0.089,
        c.iron,
      );
      beam(
        out,
        'iron',
        pier.at(u, landing, side * half),
        pier.at(u, landing + 1.09, side * half),
        0.096,
        0.096,
        c.iron,
      );
      if (level < 2 || j === dividers) continue;
      beam(
        out,
        'iron',
        pier.at(u, landing, side * half),
        pier.at(u + pier.length / dividers, landing + 1.04, side * half),
        0.067,
        0.067,
        c.iron,
      );
    }
  }
}

function draw(out, level) {
  excavatedMuseum(out, level);
  reception(out, level);
  secondaryVolumes(out, level);
  ferryApproach(out, level);
}
export const skyline = outward((out) => draw(out, 0), { grade: -6.2 });
export const district = outward((out) => draw(out, 1), { grade: -6.2 });
export const street = outward((out) => draw(out, 2), { grade: -6.2 });
export const closeup = outward((out) => draw(out, 3), { grade: -6.2 });

const id = plan.model;
const slug = id.replaceAll('_', '-');
const camera = [81, 35, 239];
const lookAt = [0, 7, -4];
const module = `content/worldgen/source/places/${plan.cell}/${id}/models/${slug}-model.mjs`;
export const model = {
  id,
  title: plan.title,
  key: id,
  cell: plan.cell,
  recipe: `${slug}-model.mjs`,
  surfaces,
  build: closeup,
  wikidataId: plan.wikidataId,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: plan.sectionBasis,
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The standing Museum of Old and New Art under the Berriedale clifftop, with rusted steel walls, concrete grille bays, green roof, the white Courtyard House entrance and the ferry stair.',
  camera,
  lookAt,
  sunDirection: [86, 136, 99],
  recipeDependencies: ['generate-motat-building.mjs'],
  embeddedCanonicalGraphs: [
    'metal_standing_seam',
    'concrete_plain',
    'stone_sandstone_raw',
    'plaster_lime',
    'metal_painted',
  ],
  mediumFiContext: {
    scale: 1,
    cameraYaw: 0.09,
    groundY: d.waterLevelY,
    far: 3000,
    focus: { center: lookAt },
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  qaCameras: [
    { name: 'derwent-steel-facade', position: [57, 22, 170], lookAt },
    { name: 'courtyard-house-and-ferry-stair', position: [159, 28, 54], lookAt: [83, 8, -10] },
    { name: 'round-house-and-pharos', position: [-139, 27, 111], lookAt: [-94, 7, 3] },
    { name: 'pharos-vault-over-the-water', position: [-125, 4, 88], lookAt: [-85, 4, 28] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `${slug}-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 2.55,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 1.38, surfaces },
      street: { export: 'street', errorMeters: 0.45, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.14, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceDocuments: plan.requiredSourceDocuments,
  sourceLicense:
    'Original standing-exterior reconstruction from the exact CC0 riverfront Qualla photographs, mapped built outlines, official terrain elevations and architect and heritage written sources.',
};
