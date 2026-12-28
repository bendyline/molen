/** Folded silver sails and glazed fissures at Zhengzhou Grand Theater. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  // The photo shows pale silver panels even in shade. Retain diffuse light without a sky probe.
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#506972',
    name: 'deep glazed fissures',
    roughness: 0.28,
    metallic: 0.16,
  },
};
const stone = [0.56, 0.54, 0.51];
const gray = [0.52, 0.54, 0.53];
const fog = [
  [0.66, 0.68, 0.66],
  [0.71, 0.72, 0.7],
  [0.69, 0.71, 0.7],
  [0.63, 0.65, 0.64],
];
const blue = [
  [0.22, 0.34, 0.4],
  [0.25, 0.38, 0.43],
  [0.29, 0.41, 0.44],
];
// Seam-stitched retained podium outline in the geotagged entrance frame, in metres.
export const theaterOutline = [
  [-102.548, -6.5901],
  [-96.3908, 12.9874],
  [-87.1144, 26.3999],
  [-71.7838, 44.9064],
  [-57.7655, 54.1955],
  [-43.1312, 60.1054],
  [-26.0392, 66.214],
  [-17.3712, 66.5473],
  [-10.3224, 56.6096],
  [1.4608, 59.0071],
  [1.3903, 68.9699],
  [19.0543, 71.9407],
  [30.9041, 72.6046],
  [44.5101, 71.8429],
  [60.9271, 66.6058],
  [76.6867, 59.5031],
  [92.1182, 50.0961],
  [78.2319, 40.0828],
  [90.6375, 25.3857],
  [97.0729, 13.3412],
  [104.7417, -8.2049],
  [103.3024, -27.6704],
  [101.3565, -42.9887],
  [91.8803, -51.2004],
  [72.1985, -56.7836],
  [55.632, -60.3024],
  [15.1886, -61.4405],
  [-10.2912, -57.1074],
  [-20.6449, -65.9779],
  [-30.2971, -73.2241],
  [-46.709, -78.9593],
  [-59.2603, -81.2474],
  [-78.1765, -81.4538],
  [-78.2092, -81.274],
  [-82.6971, -81.2803],
  [-84.8985, -66.4687],
  [-83.6963, -51.1752],
  [-83.7647, -50.7997],
  [-83.546, -49.2635],
  [-80.568, -35.5028],
  [-76.1203, -20.2273],
  [-72.4143, -14.5639],
  [-72.9009, -6.4226],
  [-79.6858, 2.0668],
  [-88.3273, -7.9879],
  [-91.5971, -7.8358],
  [-91.6285, -7.6634],
];
const podiumShell = outwardRing(theaterOutline);
const podiumTriangles = [
  [46, 0, 1],
  [44, 45, 46],
  [43, 44, 46],
  [39, 40, 41],
  [38, 39, 41],
  [37, 38, 41],
  [36, 37, 41],
  [35, 36, 41],
  [34, 35, 41],
  [33, 34, 41],
  [32, 33, 41],
  [31, 32, 41],
  [30, 31, 41],
  [29, 30, 41],
  [28, 29, 41],
  [27, 28, 41],
  [26, 27, 41],
  [25, 26, 41],
  [24, 25, 41],
  [23, 24, 41],
  [22, 23, 41],
  [21, 22, 41],
  [20, 21, 41],
  [19, 20, 41],
  [18, 19, 41],
  [17, 18, 41],
  [16, 17, 41],
  [15, 16, 41],
  [14, 15, 41],
  [13, 14, 41],
  [12, 13, 41],
  [11, 12, 41],
  [9, 10, 11],
  [6, 7, 8],
  [5, 6, 8],
  [4, 5, 8],
  [3, 4, 8],
  [2, 3, 8],
  [1, 2, 8],
  [43, 46, 1],
  [11, 41, 42],
  [9, 11, 42],
  [8, 9, 42],
  [43, 1, 8],
  [42, 43, 8],
];

function footprintLimit(centerX, centerZ, x, z) {
  const dx = x - centerX;
  const dz = z - centerZ;
  let extent = 1;
  for (let i = 0; i < theaterOutline.length; i++) {
    const [a, b] = theaterOutline[i];
    const [c, d] = theaterOutline[(i + 1) % theaterOutline.length];
    const sx = c - a;
    const sz = d - b;
    const determinant = dx * sz - dz * sx;
    if (Math.abs(determinant) < 1e-9) continue;
    const ax = a - centerX;
    const az = b - centerZ;
    const t = (ax * sz - az * sx) / determinant;
    const u = (ax * dz - az * dx) / determinant;
    if (t > 0 && t < extent && u >= 0 && u <= 1) extent = t * 0.995;
  }
  return [centerX + extent * dx, centerZ + extent * dz];
}
const rim = [
  [-1, -0.22],
  [-0.86, 0.43],
  [-0.53, 0.94],
  [-0.02, 1],
  [0.55, 0.84],
  [1, 0.29],
  [0.89, -0.34],
  [0.46, -0.92],
  [-0.19, -1],
  [-0.79, -0.65],
];
const sails = [
  { x: -51, z: 4, w: 49, d: 52, h: 50, turn: 1, drift: 8 },
  { x: 51, z: -4, w: 47, d: 55, h: 45.3, turn: -1, drift: -6.8 },
  { x: 1, z: -46, w: 50, d: 21, h: 31, turn: 1, drift: 1.5 },
];
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function profile({ x, z, w, d, h, turn, drift }, t) {
  const scale = 0.77 + 0.19 * Math.sin(Math.PI * t * 0.56);
  return rim.map(([u, v], i) => {
    const shears = (i === 2 || i === 7 ? 0.5 : 1) * t;
    const sweep = Math.max(0, 1 - u * turn) * t * 5.8;
    const [east, south] = footprintLimit(
      x,
      z,
      x + w * u * scale + drift * (t - 0.3),
      z + d * v * scale + 6 * shears * turn,
    );
    return [east, 5.5 + (h - 5.5) * t - t * (4.62 * (1 - v) + sweep), south];
  });
}
function hull(out, shape, detail) {
  const levels = (detail === 'skyline' ? [0, 0.53, 1] : [0, 0.21, 0.48, 0.73, 1]).map((t) =>
    profile(shape, t),
  );
  const cap = levels.at(-1);
  const peak = [shape.x + shape.turn * 8, shape.h, shape.z - 8];
  for (let i = 0; i < cap.length; i++) {
    const points = [peak, cap[i], cap[(i + 1) % cap.length]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      fog[(i + 1) % fog.length],
    );
  }
  const n = { master: 9, district: 4, skyline: 1 }[detail];
  for (let j = 1; j < levels.length; j++) {
    const [lo, hi] = [levels[j - 1], levels[j]];
    for (let i = 0; i < lo.length; i++) {
      const k = (i + 1) % lo.length;
      const inner = shape.turn === 1 ? i === 4 || i === 5 : i === 0 || i === 9;
      for (let c = 0; c < n; c++) {
        const a = c / n,
          b = (c + 1) / n;
        const q = [
          mix(lo[i], lo[k], a),
          mix(lo[i], lo[k], b),
          mix(hi[i], hi[k], b),
          mix(hi[i], hi[k], a),
        ];
        const slot = j <= 2 && inner ? 'glass' : 'roof';
        face(
          out,
          slot,
          q,
          slot === 'glass' ? blue[(i + c) % blue.length] : fog[(c + 2 * i + j) % fog.length],
        );
      }
    }
  }
}
function hall(out, detail) {
  loft(
    out,
    'base',
    [podiumShell.map(([x, z]) => [x, -3.5, z]), podiumShell.map(([x, z]) => [x, 1.01, z])],
    stone,
    { cap: false },
  );
  for (const triangle of podiumTriangles) {
    const [a, b, c] = triangle.map((i) => [theaterOutline[i][0], 1.01, theaterOutline[i][1]]);
    tri(out, 'base', a, b, c, stone);
  }
  box(out, 'glass', [-35, 0.98, -38], [34, 32.8, 42.7], blue[0]);
  box(out, 'wall', [-49, 1.0, -50], [46, 8.5, 46.3], gray);
  box(out, 'glass', [-45.8, 1.12, 44.7], [44.6, 8.24, 46.8], blue[0]);
  box(out, 'trim', [-44, 8.28, 45.6], [44, 9.3, 49.1], fog[0]);
  const count = { master: 27, district: 14, skyline: 6 }[detail];
  for (let i = 0; i < count; i++) {
    const a = -29.9 + (i * 59.8) / count,
      b = a + 59.8 / count - 0.16;
    face(
      out,
      'glass',
      [
        [a, 9.28, 43.0],
        [b, 9.28, 43.0],
        [b, 28.4, 43.0],
        [a, 28.4, 43.0],
      ],
      blue[i % blue.length],
    );
    if (detail !== 'skyline') box(out, 'trim', [a, 1.21, 46.77], [a + 0.09, 8.23, 46.93], fog[2]);
  }
  box(out, 'base', [-34, -2.2, 46.78], [34, 5.1, 56.35], stone);
  const dividers =
    detail === 'master' ? [-29, -22, -15, -8, -1, 6, 13, 20, 27] : [-28, -14, 0, 14, 28];
  for (const x of dividers) box(out, 'trim', [x, 5.1, 46.79], [x + 0.13, 8.18, 46.96], fog[2]);
  entranceStair(out, detail);
}

// The south stair is slightly cross-sloped. The toe heights come from direct viewer-grade rays.
const toe = 83.95;
const stairGrade = [
  [-34, 0.739],
  [-33, 0.734],
  [-22, 0.566],
  [-11, 0.376],
  [0, 0.126],
  [11, -0.141],
  [22, -0.282],
  [33, -0.378],
  [34, -0.382],
];
export const stairOutline = [
  [-34, 46.78],
  [34, 46.78],
  [34, toe],
  [-34, toe],
];
function entranceStair(out, detail) {
  const count = detail === 'master' ? 22 : detail === 'district' ? 12 : 5;
  for (let c = 1; c < stairGrade.length; c++) {
    const [a, ay] = stairGrade[c - 1];
    const [b, by] = stairGrade[c];
    for (let i = 0; i < count; i++) {
      const z = toe - ((toe - 56.3) * i) / count;
      const back = toe - ((toe - 56.3) * (i + 1)) / count;
      const t = i / (count - 1);
      const prev = (i - 1) / (count - 1);
      const topA = ay + (5.1 - ay) * t;
      const topB = by + (5.1 - by) * t;
      const bottomA = i === 0 ? ay - 0.8 : ay + (5.1 - ay) * prev;
      const bottomB = i === 0 ? by - 0.8 : by + (5.1 - by) * prev;
      quad4(out, 'base', [a, topA, z], [b, topB, z], [b, topB, back], [a, topA, back], stone);
      quad4(out, 'base', [a, bottomA, z], [b, bottomB, z], [b, topB, z], [a, topA, z], stone);
      if (c === 1)
        quad4(out, 'base', [a, -2.2, back], [a, -2.2, z], [a, topA, z], [a, topA, back], gray);
      if (c === stairGrade.length - 1)
        quad4(out, 'base', [b, -2.2, z], [b, -2.2, back], [b, topB, back], [b, topB, z], gray);
    }
  }
}

function build(out, detail) {
  hall(out, detail);
  for (const sail of sails) hull(out, sail, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
