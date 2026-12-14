/** Hans Hollein's Interbank headquarters. Local +X is south and +Z is west. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.42, metallic: 0.29 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.17 },
};

const silver = [0.66, 0.67, 0.64];
const cable = [0.48, 0.49, 0.46];
const glazing = [0.145, 0.201, 0.217];
const wingGlass = [0.205, 0.332, 0.377];
const dark = [0.205, 0.223, 0.236];
const bronze = [0.31, 0.2, 0.177];
const ivory = [0.88, 0.88, 0.81];
const limestone = [0.62, 0.53, 0.45];
const granito = [0.505, 0.414, 0.384];
const concrete = [0.56, 0.553, 0.529];
const roof = [0.258, 0.288, 0.292];
const tint = (color, factor) => color.map((value) => value * factor);
const pale = 'palette:#ffffff';
const datum = -8;

const arc = [
  [-5.18, 51.13],
  [0.08, 46.46],
  [5.34, 39.74],
  [9.42, 33.03],
  [14.09, 24.27],
  [16.72, 15.8],
  [18.18, 8.5],
  [18.47, -0.55],
  [17.89, -7.56],
];
const back = [
  [12.63, -11.94],
  [-7.2, -10.8],
  [-10.7, -3.8],
  [-9.1, 9.2],
  [-3.42, 10.25],
  [-10.14, 24.56],
  [-7.22, 26.89],
  [-10.72, 33.32],
  [-6.34, 38.28],
];
const podium = [
  [-20.5, 37.5],
  [-14.5, 45.3],
  [-5.2, 51.2],
  [1.2, 47.5],
  [11.0, 38.4],
  [18.9, 27.5],
  [23.0, 16.7],
  [26.2, 5.4],
  [28.3, -8.8],
  [27.2, -23.2],
  [24, -35.4],
  [11.17, -42.59],
  [-16.27, -39.38],
  [-22.5, -24.5],
  [-18.2, 11.8],
];
const annex = [
  [-17.73, 14.63],
  [-23.86, -31.5],
  [-16.27, -39.38],
  [10.6, -42.4],
  [12.63, -29.45],
  [4.46, -11.35],
  [-7.8, 13.46],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function top(out, slot, points, color, up = true) {
  const indexes = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let index = 0; index < indexes.length; index += 3) {
    const corners = indexes.slice(index, index + 3).map((i) => points[i]);
    if (normalFor(...corners)[1] > 0 !== up) corners.reverse();
    out.addTriangle(
      slot,
      pale,
      corners,
      normalFor(...corners),
      corners.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function shell(out, slot, lower, upper, color, roofSlot = slot, roofColor = color) {
  for (let index = 0; index < lower.length; index++) {
    const next = (index + 1) % lower.length;
    face(out, slot, [lower[index], lower[next], upper[next], upper[index]], color);
  }
  top(out, slot, lower, color, false);
  top(out, roofSlot, upper, roofColor);
}

const atY = (ring, y) => ring.map(([x, z]) => [x, y, z]);
// This hull and render order make each façade face outward, including the concave return.
const wallRing = (ring) => {
  const area = ring.reduce((sum, [x, z], i) => {
    const [nextX, nextZ] = ring[(i + 1) % ring.length];
    return sum + x * nextZ - nextX * z;
  }, 0);
  return area < 0 ? ring : ring.toReversed();
};

function arcPoint(t) {
  const s = Math.min(arc.length - 1, t * (arc.length - 1));
  const i = Math.min(arc.length - 2, Math.floor(s));
  return arc[i].map((value, axis) => value + (arc[i + 1][axis] - value) * (s - i));
}

function lean(y, amount) {
  return amount * Math.max(0, (y - 9) / 79);
}

function facade(t, y, offset = 0, amount = 5) {
  const [x, z] = arcPoint(t);
  const shift = lean(y, amount);
  return [x + 0.58 * shift + offset, y, z + 0.8146164741766521 * shift];
}

function screenFace(out, slot, points, color) {
  if (normalFor(points[0], points[1], points[2])[0] < 0) points.reverse();
  face(out, slot, points, color);
}

const cornice = (t) => 76.4 + 13.8 * t - 3.7 * t * t;
const glassTop = (t) => 72.4 + 7.3 * t - 1.7 * t * t;

function climbingCables(out, tier) {
  const count = tier === 'master' ? 14 : tier === 'district' ? 10 : 8;
  const intercepts = Array.from({ length: count }, (_, i) => -63 + (i * 134) / (count - 1));
  for (const base of intercepts) {
    for (let index = 0; index < arc.length - 1; index++) {
      const u = index / (arc.length - 1),
        v = (index + 1) / (arc.length - 1);
      // The titanium traverses the full elevation in diagonal bands, stopping at the open crown.
      const a = Math.max(u, (5.5 - base) / 74);
      const b = Math.min(v, (73.8 - base) / 74);
      if (b <= a) continue;
      const ya = Math.min(glassTop(a), base + 74 * a);
      const yb = Math.min(glassTop(b), base + 74 * b);
      if (yb - ya < 0.04) continue;
      const width = tier === 'skyline' ? 0.22 : 0.115;
      screenFace(
        out,
        'metal',
        [
          facade(b, yb - 0.5 * width, 0.43),
          facade(a, ya - 0.5 * width, 0.43),
          facade(a, ya + 0.5 * width, 0.43),
          facade(b, yb + 0.5 * width, 0.43),
        ],
        cable,
      );
    }
  }
}

function curvedTower(out, tier) {
  const divisions = tier === 'master' ? 24 : tier === 'district' ? 16 : 8;
  const storeys = tier === 'skyline' ? 6 : 20;
  const wholeFront = Array.from({ length: divisions + 1 }, (_, i) => i / divisions);
  for (let index = 0; index < divisions; index++) {
    const a = wholeFront[index],
      b = wholeFront[index + 1];
    for (let floor = 0; floor < storeys; floor++) {
      const lo = floor / storeys,
        hi = (floor + 1) / storeys;
      const height = (t, f) => 5.4 + (glassTop(t) - 5.4) * f;
      const ya = height(a, lo),
        yb = height(b, lo),
        za = height(a, hi),
        zb = height(b, hi);
      const tone = tint(glazing, 0.89 + ((index * 3 + floor * 7) % 7) * 0.027);
      screenFace(
        out,
        'glass',
        [
          facade(b, yb, -0.55, 3.4),
          facade(a, ya, -0.55, 3.4),
          facade(a, za, -0.55, 3.4),
          facade(b, zb, -0.55, 3.4),
        ],
        tone,
      );
      screenFace(
        out,
        'metal',
        [
          facade(b, zb - 0.12, -0.48, 3.4),
          facade(a, za - 0.12, -0.48, 3.4),
          facade(a, za, -0.48, 3.4),
          facade(b, zb, -0.48, 3.4),
        ],
        dark,
      );
      if (tier === 'master') {
        const middle = (a + b) / 2;
        screenFace(
          out,
          'metal',
          [
            facade(middle + 0.0007, yb, -0.42, 3.4),
            facade(middle - 0.0007, ya, -0.42, 3.4),
            facade(middle - 0.0007, za, -0.42, 3.4),
            facade(middle + 0.0007, zb, -0.42, 3.4),
          ],
          dark,
        );
      }
    }
    const height = (t) => cornice(t) - 0.2;
    screenFace(
      out,
      'metal',
      [
        facade(b, height(b), -0.13),
        facade(a, height(a), -0.13),
        facade(a, height(a) + 0.58, -0.13),
        facade(b, height(b) + 0.58, -0.13),
      ],
      silver,
    );
    face(
      out,
      'metal',
      [
        facade(b, height(b), -0.72),
        facade(a, height(a), -0.72),
        facade(a, height(a) + 0.58, -0.72),
        facade(b, height(b) + 0.58, -0.72),
      ],
      dark,
    );
    const frameInterval = tier === 'skyline' ? 4 : divisions / 8;
    if (index % frameInterval === 0 && index > 0) {
      beam(out, 'metal', facade(a, 5.6, 0.05), facade(a, height(a), 0.05), 0.18, 0.22, silver);
    }
  }
  beam(out, 'metal', facade(1, 5.6, 0.07), facade(1, cornice(1), 0.07), 0.71, 0.45, silver);
  beam(out, 'metal', facade(0, 5.6, 0.07), facade(0, cornice(0), 0.07), 0.52, 0.38, silver);
  beamPath(
    out,
    'metal',
    wholeFront.map((t) => facade(t, 5.55, 0.03)),
    0.48,
    0.45,
    silver,
  );

  const rear = (y) => {
    const step = lean(y, 3.4);
    return back
      .toReversed()
      .map(([x, z], i) => [x + 0.58 * step, y - 0.65 - i * 0.13, z + 0.8146164741766521 * step]);
  };
  const rearRing = (y, roof = false) => [
    facade(0, roof ? glassTop(0) : y, -0.55, 3.4),
    ...rear(y),
    facade(1, roof ? glassTop(1) : y, -0.55, 3.4),
  ];
  const low = rearRing(5.4),
    high = rearRing(78, true);
  for (let index = 0; index < low.length - 1; index++) {
    const slot = index === 4 ? 'metal' : 'glass';
    const color = index === 4 ? bronze : tint(dark, 0.82 + 0.086 * (index % 4));
    face(out, slot, [low[index + 1], low[index], high[index], high[index + 1]], color);
    if (tier === 'skyline') continue;
    for (let level = 1; level < 19; level++) {
      const y = 5.6 + level * 3.59;
      const bottom = rearRing(y),
        above = rearRing(y + 0.13);
      face(
        out,
        'metal',
        [bottom[index + 1], bottom[index], above[index], above[index + 1]].map(([x, y, z]) => [
          x - 0.1,
          y,
          z,
        ]),
        tint(color, 0.73),
      );
    }
  }
  const lid = [
    ...high,
    ...wholeFront
      .slice(1, -1)
      .toReversed()
      .map((t) => facade(t, glassTop(t), -0.55, 3.4)),
  ];
  top(out, 'roof', lid, roof);
  climbingCables(out, tier);

  const support = [
    [-9.8, -6.0],
    [-5.2, -9.8],
    [4.7, -8.7],
    [8.2, -4.6],
    [8.0, 4.5],
    [3.8, 8.1],
    [-7.7, 7.6],
  ];
  const ring = wallRing(support);
  shell(out, 'metal', atY(ring, 76.2), atY(ring, 78.3), dark);
  const count = tier === 'skyline' ? 12 : tier === 'district' ? 20 : 32;
  const disc = Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count;
    return [-1.52 + 10 * Math.cos(angle), 0.38 + 10 * Math.sin(angle)];
  });
  const braces = tier === 'skyline' ? 4 : 8;
  for (let i = 0; i < braces; i++) {
    const angle = (2 * Math.PI * i) / braces,
      next = (2 * Math.PI * (i + 1)) / braces;
    const point = (r, y, a) => [-1.52 + r * Math.cos(a), y, 0.38 + r * Math.sin(a)];
    beam(out, 'metal', point(4.8, 78.15, angle), point(7.8, 87.3, angle), 0.42, 0.38, silver);
    if (tier !== 'skyline')
      beam(out, 'metal', point(4.8, 78.15, angle), point(7.8, 87.3, next), 0.24, 0.24, cable);
  }
  prism(out, 'deck', disc, 87.35, 87.99, roof);
  for (const x of [-3.4, 0.4])
    box(out, 'metal', [x - 0.17, 87.987, -1.7], [x + 0.17, 88, 2.45], ivory);
  box(out, 'metal', [-3.4, 87.987, 0.2], [0.4, 88, 0.55], ivory);
}

function annexWalls(out, tier) {
  const ring = wallRing(annex);
  shell(out, 'glass', atY(ring, 0.02), atY(ring, 25.72), wingGlass, 'roof', roof);
  const levels = tier === 'skyline' ? 3 : 6;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const pos = (offset, y) => [a[0] + dx * offset - 0.08 * dz, y, a[1] + dz * offset + 0.08 * dx];
    for (let j = 1; j <= levels; j++) {
      const y = (25.69 * j) / levels;
      face(
        out,
        'metal',
        [pos(0, y - 0.2), pos(len, y - 0.2), pos(len, y + 0.09), pos(0, y + 0.09)],
        cable,
      );
    }
    const bays = tier === 'skyline' ? 1 : Math.ceil(len / (tier === 'master' ? 2.17 : 4.7));
    for (let j = 1; j < bays; j++) {
      const u = (j * len) / bays;
      face(
        out,
        'metal',
        [pos(u - 0.06, 0.04), pos(u + 0.06, 0.04), pos(u + 0.06, 25.76), pos(u - 0.06, 25.76)],
        silver,
      );
    }
  }
  // A 16-metre volume cantilevers at the end of the six-level glazed wing.
  const cube = wallRing(
    [
      [-7.1, -8.8],
      [8.8, -7.1],
      [7.1, 8.8],
      [-8.8, 7.1],
    ].map(([x, z]) => [x + 14.2, z - 35.2]),
  );
  shell(out, 'glass', atY(cube, 10), atY(cube, 25.87), tint(wingGlass, 1.23), 'roof', roof);
  shell(out, 'metal', atY(cube, 25.87), atY(cube, 26), silver);
  shell(out, 'metal', atY(cube, 9.84), atY(cube, 10.07), cable);
  if (tier !== 'skyline')
    for (let i = 0; i < cube.length; i++) {
      const a = cube[i],
        b = cube[(i + 1) % cube.length];
      const front = (t, y) => [
        a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * 0.004,
        y,
        a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * 0.004,
      ];
      for (let j = 1; j < 9; j++) {
        const u = j / 9;
        face(
          out,
          'metal',
          [
            front(u - 0.003, 10.07),
            front(u + 0.003, 10.07),
            front(u + 0.003, 25.87),
            front(u - 0.003, 25.87),
          ],
          silver,
        );
      }
    }
}

function lobby(out, tier) {
  const ring = wallRing(podium);
  shell(out, 'stone', atY(ring, datum), atY(ring, 0), limestone, 'deck', concrete);
  const core = wallRing([
    [-11.5, 13],
    [-10, 39.6],
    [-3.9, 46.3],
    [11.2, 32.2],
    [15.9, 14.7],
    [15.9, -7.2],
    [-8.4, -10.8],
  ]);
  shell(out, 'glass', atY(core, 0.04), atY(core, 5.46), tint(glazing, 0.84));
  const columns = tier === 'skyline' ? 3 : 6;
  for (let i = 0; i < columns; i++) {
    const [x, , z] = facade(i / columns, 0, -1.42);
    box(out, 'deck', [x - 0.39, 0, z - 0.43], [x + 0.39, 5.59, z + 0.43], concrete);
  }
  const wedge = wallRing([
    [-18.61, 22.81],
    [-10.72, 33.32],
    [-8.97, 35.36],
    [-11.6, 36.53],
    [-15.39, 37.4],
    [-18.9, 37.11],
    [-18.61, 33.9],
    [-20.07, 33.61],
  ]);
  const peak = (x, z) => Math.min(12.9, 6.5 + 0.38 * (z - 22.8) + 0.17 * (x + 18.6));
  shell(
    out,
    'stone',
    atY(wedge, 0.02),
    wedge.map(([x, z]) => [x + 0.43, peak(x, z), z - 0.44]),
    granito,
    'stone',
    tint(granito, 1.12),
  );
  const second = wallRing([
    [-15.9, 22.2],
    [-11.2, 26.9],
    [-9.3, 32.2],
    [-10.8, 34.4],
    [-15.1, 30.9],
  ]);
  shell(
    out,
    'stone',
    atY(second, 0.04),
    second.map(([x, z]) => [x + 0.86, peak(x, z) + 0.8, z - 0.36]),
    tint(granito, 0.9),
  );
  // Shallow landscaped arrival between the stone cheek wall and the wing.
  const entry = wallRing([
    [-24.9, 6.6],
    [-15.4, 6.2],
    [-12.7, 20.9],
    [-21.65, 23.6],
  ]);
  shell(out, 'deck', atY(entry, -0.05), atY(entry, 0.13), concrete);
  box(out, 'glass', [-12.98, 0.13, 8.6], [-12.7, 3.21, 19.7], tint(wingGlass, 0.77));
  for (const z of tier === 'skyline' ? [8.63, 19.68] : [8.63, 11.25, 14.0, 16.5, 19.68])
    box(out, 'metal', [-13.06, 0.13, z - 0.045], [-12.62, 3.27, z + 0.045], silver);
  const canopy = wallRing([
    [-23.75, 16.4],
    [-13.1, 8.4],
    [-11.92, 20.4],
    [-17.0, 24.45],
  ]);
  const canHeight = (x, z) => 3.6 + 0.135 * (-x - 12) + 0.024 * (z - 12);
  shell(
    out,
    'metal',
    canopy.map(([x, z]) => [x, canHeight(x, z) - 0.28, z]),
    canopy.map(([x, z]) => [x, canHeight(x, z), z]),
    ivory,
  );
  if (tier === 'master') {
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      face(
        out,
        'stone',
        [
          [-18.68, 0.3, 22.81 + 11 * t],
          [-18.65, 0.3, 22.81 + 11 * t + 0.025],
          [-18.31, 6.35 + 3.7 * t, 22.61 + 11 * t + 0.025],
          [-18.33, 6.35 + 3.7 * t, 22.61 + 11 * t],
        ],
        tint(granito, 0.88),
      );
    }
  }
}

const glyphs = {
  I: [[0, 0, 0, 1]],
  n: [
    [0, 0, 0, 0.72],
    [0, 0.55, 0.48, 0.72],
    [0.48, 0.72, 0.74, 0.51],
    [0.74, 0.51, 0.74, 0],
  ],
  t: [
    [0.36, 0, 0.36, 1],
    [0.06, 0.65, 0.68, 0.65],
  ],
  e: [
    [0.08, 0.35, 0.74, 0.35],
    [0.74, 0.35, 0.57, 0.7],
    [0.57, 0.7, 0.15, 0.66],
    [0.15, 0.66, 0.08, 0.35],
    [0.08, 0.35, 0.26, 0.07],
    [0.26, 0.07, 0.72, 0.08],
  ],
  r: [
    [0.08, 0, 0.08, 0.71],
    [0.08, 0.52, 0.58, 0.7],
  ],
  b: [
    [0.08, 0, 0.08, 1],
    [0.08, 0.56, 0.51, 0.7],
    [0.51, 0.7, 0.72, 0.51],
    [0.72, 0.51, 0.72, 0.18],
    [0.72, 0.18, 0.5, 0.07],
    [0.5, 0.07, 0.08, 0.19],
  ],
  a: [
    [0.74, 0, 0.74, 0.72],
    [0.74, 0.59, 0.27, 0.7],
    [0.27, 0.7, 0.09, 0.53],
    [0.09, 0.53, 0.09, 0.23],
    [0.09, 0.23, 0.31, 0.07],
    [0.31, 0.07, 0.74, 0.13],
  ],
  k: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.28, 0.71, 0.7],
    [0.29, 0.37, 0.77, 0],
  ],
};

function branding(out, tier) {
  const mark = [
    [0.112, 66.5],
    [0.174, 67.2],
    [0.172, 72.0],
    [0.11, 70.8],
  ];
  const hole = [
    [0.127, 67.8],
    [0.156, 68.1],
    [0.156, 70.5],
    [0.126, 69.9],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    screenFace(
      out,
      'metal',
      [mark[i], hole[i], hole[j], mark[j]].map(([u, y]) => facade(u, y, 0.55)),
      ivory,
    );
  }
  if (tier === 'skyline') return;
  let offset = 0.207;
  for (const letter of 'Interbank') {
    for (const [x1, y1, x2, y2] of glyphs[letter]) {
      const a = facade(offset + x1 * 0.039, 68 + y1 * 3.27, 0.54),
        b = facade(offset + x2 * 0.039, 68 + y2 * 3.27, 0.54);
      beam(out, 'metal', a, b, 0.21, 0.13, ivory);
    }
    offset += letter === 'I' ? 0.026 : 0.045;
  }
}

function interbank(out, tier) {
  lobby(out, tier);
  annexWalls(out, tier);
  curvedTower(out, tier);
  branding(out, tier);
}

export const buildMaster = (out) => interbank(out, 'master');
export const buildDistrict = (out) => interbank(out, 'district');
export const buildSkyline = (out) => interbank(out, 'skyline');
