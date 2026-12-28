import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  outwardRing,
  wallFace,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  bands: { slot: 'trim', graph: 'stone_granite', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.18 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38 },
  door: { slot: 'door', localRef: 'palette:#ffffff', name: 'dark timber', roughness: 0.84 },
};
const brick = rgb('a36c58');
const darkBrick = rgb('915e4d');
const trim = rgb('c2a991');
const green = rgb('416964');
const glass = rgb('485053');
const timber = rgb('655245');
const stone = rgb('aaa193');
const gold = rgb('c6a063');
const corners = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

function solid(out, slot, center, profile, sides, color, rotation = 0) {
  lathe(
    out,
    slot,
    center,
    profile.map(([y, rx, rz = rx]) => [y, rx, rz]),
    sides,
    color,
    { rotation },
  );
}
function cross(out, x, y, z, scale) {
  const half = 0.49 * scale;
  beam(out, 'bands', [x, y, z], [x, y + scale, z], 0.1 * scale, 0.1 * scale, gold);
  beam(
    out,
    'bands',
    [x - half, y + 0.69 * scale, z],
    [x + half, y + 0.69 * scale, z],
    0.095 * scale,
    0.094 * scale,
    gold,
  );
}
function arch(out, mount, base, width, h, depth, detail, isDoor = false) {
  const points = (w, sill, rise) => [
    [-w, sill],
    [-w, sill + rise - w],
    [-w * 0.86, sill + rise - w * 0.5],
    [-w * 0.5, sill + rise - w * 0.14],
    [0, sill + rise],
    [w * 0.5, sill + rise - w * 0.14],
    [w * 0.86, sill + rise - w * 0.5],
    [w, sill + rise - w],
    [w, sill],
  ];
  const frame = points(width * 0.57, base - 0.17, h + 0.36);
  const pane = points(width * 0.5, base, h);
  const center = mount(0, base + h * 0.5, depth + 0.012);
  for (let i = 0; i < pane.length; i++) {
    const next = (i + 1) % pane.length;
    const [a, b] = pane[i],
      [c, d] = pane[next];
    tri(
      out,
      isDoor ? 'door' : 'glass',
      center,
      mount(a, b, depth + 0.014),
      mount(c, d, depth + 0.014),
      isDoor ? timber : glass,
    );
    const [e, f] = frame[i],
      [g, j] = frame[next];
    quad4(
      out,
      'bands',
      mount(e, f, depth),
      mount(g, j, depth),
      mount(c, d, depth + 0.014),
      mount(a, b, depth + 0.014),
      trim,
    );
  }
  if (detail === 'master') {
    beam(
      out,
      'bands',
      mount(0, base, depth + 0.05),
      mount(0, base + h - 0.08, depth + 0.05),
      0.075,
      0.07,
      trim,
    );
    beam(
      out,
      'bands',
      mount(-width * 0.44, base + h * 0.55, depth + 0.05),
      mount(width * 0.44, base + h * 0.55, depth + 0.05),
      0.075,
      0.07,
      trim,
    );
  }
}
function hips(out, center, footprint, y0, y1) {
  const [w, l] = footprint;
  solid(
    out,
    'roof',
    center,
    [
      [y0, w, l],
      [y0 + 0.28, w, l],
      [y1, w * 0.24, l * 0.28],
    ],
    4,
    green,
    Math.PI / 4,
  );
}
// The west-facing wall and east apse fix the retained mapped envelope in metres.
export const cathedralOutline = [
  [7.6515, 20.4267],
  [-8.2898, 20.4267],
  [-8.0802, 5.2066],
  [-11.7703, 5.1358],
  [-11.7159, -7.5127],
  [-8.4231, -7.5671],
  [-8.2598, -13.6301],
  [-5.5875, -19.3394],
  [-2.7873, -21.296],
  [0.4945, -22.0089],
  [4.2798, -20.1612],
  [6.3616, -17.7583],
  [7.6705, -14.2887],
  [7.4555, -7.3685],
  [11.6055, -7.3712],
  [11.4994, 6.1345],
  [7.7467, 6.2624],
];
const baseCapY = [
  -0.7577, -2.5854, -0.7047, -1.6745, -1.8265, -1.2453, -1.4927, -1.3592, -1.0254, -0.492, -0.0858,
  0.1762, 0.4793, 0.9566, 1.2813, 0.8722, 0.751,
];
const roofCapTriangles = [
  [1, 0, 16],
  [2, 1, 16],
  [4, 3, 2],
  [5, 4, 2],
  [6, 5, 2],
  [7, 6, 2],
  [8, 7, 2],
  [9, 8, 2],
  [10, 9, 2],
  [11, 10, 2],
  [12, 11, 2],
  [13, 12, 2],
  [14, 13, 2],
  [15, 14, 2],
  [16, 15, 2],
];
const shell = outwardRing(cathedralOutline);
const westWall = wallFace(cathedralOutline[1], cathedralOutline[0]);
const threshold = 1.43;
const eave = 15.25;

function sidePanel(out, slot, a, b, lowA, lowB, highA, highB, color) {
  quad4(
    out,
    slot,
    [a[0], lowA, a[1]],
    [b[0], lowB, b[1]],
    [b[0], highB, b[1]],
    [a[0], highA, a[1]],
    color,
  );
}

function shellWalls(out, detail) {
  for (let i = 0; i < shell.length; i++) {
    const a = shell[i];
    const b = shell[(i + 1) % shell.length];
    const ai = cathedralOutline.indexOf(a);
    const bi = cathedralOutline.indexOf(b);
    sidePanel(out, 'footing', a, b, -4, -4, baseCapY[ai], baseCapY[bi], stone);
    sidePanel(
      out,
      'brick',
      a,
      b,
      baseCapY[ai],
      baseCapY[bi],
      eave,
      eave,
      i % 3 === 0 ? darkBrick : brick,
    );
    const face = wallFace(a, b);
    if (detail === 'skyline') continue;
    const bind = (u0) => (u, y, p) => face.P(u0 - u, y, p);
    const isWest = a === cathedralOutline[1] && b === cathedralOutline[0];
    const spacing = face.length > 12 ? 3.7 : 3.0;
    const n = isWest ? 0 : Math.floor(face.length / spacing);
    for (let j = 0; j < n; j++) {
      const center = (face.length * (j + 1)) / (n + 1);
      arch(out, bind(center), 4.15, Math.min(1.5, face.length * 0.28), 5.4, 0.035, detail);
      if (face.length > 7) arch(out, bind(center), 11.45, 1.13, 2.32, 0.035, detail);
    }
    for (const y of [2.72, 10.24, 14.54])
      beam(
        out,
        'bands',
        face.P(0.01, y, 0.075),
        face.P(face.length - 0.01, y, 0.075),
        0.095,
        0.19,
        trim,
      );
  }
  for (const triangle of roofCapTriangles) {
    const [a, b, c] = triangle.map((i) => [cathedralOutline[i][0], eave, cathedralOutline[i][1]]);
    tri(out, 'roof', a, b, c, green);
  }
  const center = -westWall.origin[0];
  const front = (u, y, p) => westWall.P(center - u, y, p);
  if (detail !== 'skyline') {
    arch(out, front, threshold, 2.85, 6.1, 0.105, detail, true);
    arch(out, front, 10.65, 1.62, 3.85, 0.095, detail);
    for (const x of [-4.75, 4.75])
      arch(out, (u, y, p) => front(u - x, y, p), 4.45, 1.57, 6.15, 0.085, detail);
    for (const x of [-2.25, 2.25]) {
      const [a, , z] = front(x, 0, 0.22);
      abox(out, 'brick', [a - 0.19, threshold, z - 0.2], [a + 0.19, 8.0, z + 0.11], darkBrick);
      abox(out, 'bands', [a - 0.31, 7.89, z - 0.24], [a + 0.31, 8.25, z + 0.17], trim);
    }
  }
}

// Short public steps tie the west doorway to the rendered square without extending across it.
const toe = 23.2;
const stairGrade = [
  [-2.9, -2.193],
  [-2, -2.073],
  [0, -1.813],
  [2, -1.606],
  [2.9, -1.507],
];
export const stairOutline = [
  [-2.9, 20.402],
  [2.9, 20.402],
  [2.9, toe],
  [-2.9, toe],
];
function steps(out, detail) {
  const count = detail === 'skyline' ? 2 : 8;
  for (let col = 1; col < stairGrade.length; col++) {
    const [a, ay] = stairGrade[col - 1];
    const [b, by] = stairGrade[col];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        prev = (i - 1) / (count - 1);
      const z = toe - ((toe - 20.402) * i) / count;
      const back = toe - ((toe - 20.402) * (i + 1)) / count;
      const topA = ay + (threshold - ay) * t;
      const topB = by + (threshold - by) * t;
      const prevA = i === 0 ? ay - 0.42 : ay + (threshold - ay) * prev;
      const prevB = i === 0 ? by - 0.42 : by + (threshold - by) * prev;
      quad4(out, 'footing', [a, topA, z], [b, topB, z], [b, topB, back], [a, topA, back], stone);
      quad4(out, 'footing', [a, prevA, z], [b, prevB, z], [b, topB, z], [a, topA, z], trim);
      if (col === 1)
        quad4(out, 'footing', [a, -3.2, back], [a, -3.2, z], [a, topA, z], [a, topA, back], stone);
      if (col === stairGrade.length - 1)
        quad4(out, 'footing', [b, -3.2, z], [b, -3.2, back], [b, topB, back], [b, topB, z], stone);
    }
  }
}

function build(out, detail) {
  const skyline = detail === 'skyline';
  const s = detail === 'master' ? 32 : detail === 'district' ? 16 : 6;
  shellWalls(out, detail);
  steps(out, detail);
  abox(out, 'brick', [-6.8, 14.6, -7.35], [6.8, 21.5, 6.95], brick);
  abox(out, 'bands', [-7.02, 21.37, -7.49], [7.02, 22.1, 7.12], trim);
  for (const x of [-8.78, 8.64]) hips(out, [x, -1.04], [3.95, 8.56], 15.16, 21.2);
  hips(out, [0, -12.4], [9.82, 9.4], 15.16, 21.1);
  hips(out, [0, 14.0], [10.4, 8.7], 15.16, 21.8);
  solid(
    out,
    'roof',
    [0, -15.6],
    [
      [15.1, 7.8, 5.9],
      [17.7, 6.4, 4.65],
      [19.15, 2.95, 2.5],
      [19.6, 0.66, 0.71],
    ],
    Math.min(16, s),
    green,
  );
  solid(
    out,
    'brick',
    [0, 0],
    [
      [22.1, 6.53],
      [29.7, 6.53],
      [32.2, 6.28],
    ],
    s,
    darkBrick,
  );
  solid(
    out,
    'bands',
    [0, 0],
    [
      [31.9, 6.36],
      [32.22, 6.7],
      [32.65, 6.7],
      [32.96, 6.48],
    ],
    s,
    trim,
  );
  solid(
    out,
    'roof',
    [0, 0],
    [
      [32.72, 6.28],
      [34.1, 6.9],
      [36.5, 7.1],
      [38.7, 6.65],
      [41, 5.6],
      [43.55, 4.2],
      [45.55, 2.55],
      [47.8, 1.03],
      [48.2, 0.65],
    ],
    s,
    green,
  );
  solid(
    out,
    'bands',
    [0, 0],
    [
      [47.85, 0.58],
      [49.7, 0.51],
      [50.35, 0.74],
      [50.71, 0.5],
    ],
    Math.min(12, s),
    gold,
  );
  cross(out, 0, 50.65, 0, 2.7);
  for (const [cx, cz] of corners) {
    const p = [cx * 5.9, cz * 5.95];
    solid(
      out,
      'brick',
      p,
      [
        [19.7, 1.95],
        [26.7, 1.63],
        [27.1, 1.82],
      ],
      Math.min(12, s),
      darkBrick,
    );
    solid(
      out,
      'roof',
      p,
      [
        [27.06, 1.75],
        [28.25, 2.03],
        [29.3, 1.77],
        [29.95, 1.16],
        [31.1, 0.3],
        [31.45, 0.19],
      ],
      Math.min(12, s),
      green,
    );
    if (!skyline) cross(out, p[0], 31.44, p[1], 0.97);
  }
  abox(out, 'brick', [-4.25, 14.75, 15.2], [4.25, 21.0, 20.427], darkBrick);
  solid(
    out,
    'brick',
    [0, 17.55],
    [
      [20.92, 4.03, 3.1],
      [27.9, 3.75, 2.95],
    ],
    8,
    darkBrick,
  );
  solid(
    out,
    'roof',
    [0, 17.55],
    [
      [27.73, 3.9, 3.15],
      [29.1, 3.92, 3.16],
      [33.0, 2.25, 1.94],
      [36.3, 0.57, 0.51],
      [37.35, 0.3, 0.3],
    ],
    8,
    green,
    Math.PI / 8,
  );
  cross(out, 0, 37.2, 17.55, 1.72);
  // Paired dark openings below the tented belfry and a lighter archivolt over the door.
  if (!skyline) {
    abox(out, 'bands', [-3.77, 20.86, 20.31], [3.77, 21.18, 20.69], trim);
    for (const x of [-1.24, 1.24])
      arch(out, (u, y, p) => [x - u, y, 20.64 + p], 21.79, 1.69, 4.4, 0.065, detail);
    arch(out, (u, y, p) => [-u, y, 20.46 + p], 15.84, 2.17, 4.45, 0.065, detail);
    abox(out, 'bands', [-3.58, 26.84, 20.19], [3.58, 27.18, 20.77], trim);
  }
  if (skyline) return;
  if (detail === 'master')
    for (let i = 0; i < 16; i++) {
      const angle = ((i + 0.5) * Math.PI) / 8;
      const r = 6.55;
      const mount = (x, y, p) => [
        (r + p) * Math.cos(angle) - x * Math.sin(angle),
        y,
        (r + p) * Math.sin(angle) + x * Math.cos(angle),
      ];
      arch(out, mount, 23.35, 1.46, 5.6, 0.059, detail);
    }
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
