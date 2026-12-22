/** AKM's recessed Taksim façade, opera hall and stepped Culture Street blocks. */
import {
  beam,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.87 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  paving: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.89 },
  ceramic: { slot: 'trim', graph: 'tile_glazed', roughness: 0.43 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.29, roughness: 0.54 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#90a5b5',
    name: 'Clear blue-gray Taksim curtain wall',
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.24],
    doubleSided: true,
    roughness: 0.34,
  },
  sideGlass: {
    slot: 'window',
    localRef: 'palette:#566a74',
    name: 'Culture Street and side glazing',
    roughness: 0.48,
    metallic: 0.11,
  },
};
const limestone = rgb('c6bdb0');
const paving = rgb('b4b0a7');
const wall = rgb('93968e');
const edge = rgb('777c79');
const dark = rgb('424747');
const silver = rgb('b9b7ae');
const bronze = rgb('91816c');
const roof = rgb('c9c8bb');
const copper = rgb('9baaa0');
const green = rgb('7b835e');
const glass = rgb('8fa2b0');
const side = rgb('66818b');
const red = rgb('ac3428');
const redMuted = rgb('96332b');
const frontWidth = 55.98;
const portalRoof = 25;
const flyTowerHeight = 37.6;
const glazingZ = -5.65;
const lobbyFloor = 0.31;

function face(out, key, points, facing, color) {
  const n = normalFor(...points);
  const p = n.reduce((sum, v, i) => sum + v * facing[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p), color);
}

function volume(out, key, ring, lower, upper, color) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    face(
      out,
      key,
      [
        [x, lower, z],
        [a, lower, b],
        [a, upper, b],
        [x, upper, z],
      ],
      [b - z, 0, x - a],
      color,
    );
  }
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const pts = indices.slice(i, i + 3).map((index) => ring[index]);
    for (const [y, sign] of [
      [lower, -1],
      [upper, 1],
    ]) {
      face(
        out,
        key,
        pts.map(([x, z]) => [x, y, z]),
        [0, sign, 0],
        color,
      );
    }
  }
}

function operaGround(out, detail) {
  const x = frontWidth / 2;
  box(out, 'paving', [-x, -0.65, -50.1], [x, lobbyFloor, 0.1], paving);
  box(out, 'stone', [-x, -2.05, -49.1], [-x + 1.12, 24.18, 0.04], limestone);
  box(out, 'stone', [x - 1.12, -2.05, -49.1], [x, 24.18, 0.04], limestone);
  box(out, 'stone', [-x, 23.84, -50.1], [x, portalRoof, 0.08], limestone);
  box(out, 'roof', [-x + 0.22, portalRoof - 0.22, -49.98], [x - 0.22, portalRoof, 0], roof);
  box(out, 'concrete', [-27.05, -3.7, -50.12], [27.05, 24.02, -48.32], wall);
  // The actual entrances sit below a thin dark canopy on the recessed façade.
  box(out, 'steel', [-10.85, 3.48, -6.02], [10.85, 3.84, -2.12], dark);
  box(out, 'paving', [-13.1, lobbyFloor - 0.16, -6.02], [13.1, lobbyFloor + 0.08, 0.36], paving);
  if (!detail) return;
  const count = detail >= 2 ? 11 : 6;
  for (let i = 0; i <= count; i++) {
    const x = -10.52 + (21.04 * i) / count;
    box(out, 'steel', [x - 0.069, lobbyFloor, -4.74], [x + 0.069, 3.48, glazingZ + 1.19], dark);
  }
  for (const x of [-18.2, 18.2]) {
    box(out, 'paving', [x - 4.7, 0.05, -5.44], [x + 4.7, 0.11, -0.22], rgb('6d706a'));
  }
}

function operaSphere(out, detail) {
  const ring = [13, 23, 36, 52][detail],
    bands = [7, 11, 17, 25][detail];
  sphere(out, 'ceramic', [0, 8.5, -32.9], [19.75, 13.75, 19.6], red, ring, bands);
  if (detail < 2) return;
  // Thin bands shadow the glazed ceramic courses near the public foyer.
  for (const y of [3.1, 5.4, 8.2, 11.2, 14.4, 17.6, 19.8]) {
    const radius = Math.sqrt(1 - Math.pow((y - 8.5) / 13.75, 2));
    const segments = detail === 3 ? 22 : 12;
    for (let i = 0; i < segments; i++) {
      const a = Math.PI * 0.16 + (i * Math.PI * 0.68) / segments;
      const b = Math.PI * 0.16 + ((i + 1) * Math.PI * 0.68) / segments;
      const coord = (t) => [19.78 * radius * Math.cos(t), y, -32.9 + 19.63 * radius * Math.sin(t)];
      beam(out, 'ceramic', coord(a), coord(b), 0.027, 0.033, redMuted);
    }
  }
}

function operaFacade(out, detail) {
  const ends = [-26.85, 26.85],
    top = 23.72;
  const colCount = [10, 27, 42, 49][detail];
  const [x0, x1] = ends;
  if (detail)
    face(
      out,
      'glass',
      [
        [x0, lobbyFloor, glazingZ],
        [x1, lobbyFloor, glazingZ],
        [x1, top, glazingZ],
        [x0, top, glazingZ],
      ],
      [0, 0, 1],
      glass,
    );
  for (let i = 0; i <= colCount; i++) {
    const x = x0 + ((x1 - x0) * i) / colCount;
    const web = detail ? 0.064 : 0.106;
    box(
      out,
      'steel',
      [x - web, lobbyFloor, glazingZ - 0.2],
      [x + web, top, glazingZ + 0.29],
      i % 4 === 0 ? bronze : edge,
    );
    if (i === colCount) continue;
    const next = x0 + ((x1 - x0) * (i + 1)) / colCount;
    const rows = detail >= 2 ? 7 : detail ? 4 : 1;
    for (let j = 0; j < rows; j++) {
      const y = 3.95 + (j + ((i * 7 + j * 5) % 6) * 0.105) * (18.92 / rows);
      if (j < 2 && i % 3 === 1) continue;
      const color = (i + j) % 4 === 0 ? bronze : silver;
      box(
        out,
        'steel',
        [x, y, glazingZ + 0.16],
        [next, y + (j === 0 ? 0.12 : 0.23), glazingZ + 0.45],
        color,
      );
    }
  }
  if (!detail) return;
  for (const y of [5.94, 11.1, 16.78]) {
    for (const x of [-21.3, 21.3]) {
      box(out, 'stone', [x - 5.1, y - 0.33, -48.65], [x + 5.1, y, -10.88], limestone);
      box(out, 'steel', [x - 5.1, y + 0.8, -11.12], [x + 5.1, y + 0.85, -11.04], bronze);
    }
  }
}

function backstage(out, detail) {
  const footprint = [
    [38.04, -48.91],
    [-38.0, -48.91],
    [-38.0, -94.49],
    [-27.98, -94.49],
    [-27.98, -112.24],
    [-19.38, -112.24],
    [-19.38, -120.26],
    [19.44, -120.26],
    [19.44, -112.24],
    [27.99, -112.24],
    [27.99, -94.49],
    [38.04, -94.49],
  ];
  volume(out, 'concrete', footprint, -7.2, 21.7, wall);
  volume(out, 'roof', footprint, 21.7, 22.32, copper);
  box(out, 'stone', [-17.9, 19.4, -85.59], [17.9, flyTowerHeight - 0.48, -57.84], limestone);
  box(out, 'roof', [-18.04, flyTowerHeight - 0.56, -85.75], [18.05, flyTowerHeight, -57.6], roof);
  box(out, 'concrete', [-18.1, 21.65, -107.1], [19.2, 25.7, -89.3], wall);
  box(out, 'roof', [-18.25, 25.6, -107.24], [19.35, 26.02, -89.18], copper);
  if (!detail) return;
  for (const x of [-38.018, 38.058]) {
    for (const y of [1.2, 5.6, 10.0, 14.2, 18.3]) {
      const sign = Math.sign(x);
      face(
        out,
        'sideGlass',
        [
          [x, y, -88.95],
          [x, y, -56.52],
          [x, y + 1.1, -56.52],
          [x, y + 1.1, -88.95],
        ],
        [sign, 0, 0],
        side,
      );
      if (detail < 2) continue;
      for (let i = 0; i < 11; i++) {
        const z = -88.95 + i * 3.24;
        box(out, 'steel', [x - 0.084, y, z - 0.064], [x + 0.084, y + 1.1, z + 0.064], edge);
      }
    }
  }
  const fins = detail >= 2 ? 16 : 8;
  for (let i = 0; i < fins; i++) {
    const x = -23.6 + (47.2 * i) / (fins - 1);
    box(
      out,
      'steel',
      [x - 0.084, portalRoof - 0.025, -48.2],
      [x + 0.084, portalRoof + 0.12, -17.9],
      silver,
    );
  }
}

const cultureBlocks = [
  {
    outline: [
      [-45.13, -38.83],
      [-51.69, -38.93],
      [-51.66, -31.01],
      [-81.98, -31.02],
      [-81.99, -122.18],
      [-45.12, -122.08],
    ],
    base: -9.1,
    top: 14.32,
    terrace: 12.05,
    z: -31.03,
  },
  {
    outline: [
      [-89.68, -31.05],
      [-117.0, -31.17],
      [-117.12, -63.78],
      [-89.6, -63.72],
    ],
    base: -7.92,
    top: 10.27,
    terrace: 8.82,
    z: -31.16,
  },
  {
    outline: [
      [-124.92, -31.14],
      [-143.82, -31.19],
      [-143.96, -63.8],
      [-125.06, -63.76],
    ],
    base: -10.88,
    top: 6.93,
    terrace: 5.36,
    z: -31.2,
  },
  {
    outline: [
      [-149.01, -27.93],
      [-162.07, -27.92],
      [-188.89, -27.94],
      [-188.97, -63.83],
      [-149.1, -63.83],
    ],
    base: -12.15,
    top: 4.1,
    terrace: 2.64,
    z: -27.95,
  },
];
function cultureStreet(out, detail) {
  for (const block of cultureBlocks) {
    const { outline, base, top, terrace, z } = block;
    volume(out, 'stone', outline, base, top, limestone);
    volume(out, 'roof', outline, top - 0.07, top + 0.2, green);
    const edgeX = outline.filter((point) => point[1] > z - 0.52).map((point) => point[0]);
    const x0 = Math.min(...edgeX) - 0.46,
      x1 = Math.max(...edgeX) + 0.31;
    const frontZ = z + 0.78;
    box(out, 'sideGlass', [x0, terrace - 5.54, frontZ - 0.28], [x1, terrace, frontZ], side);
    box(
      out,
      'steel',
      [x0 - 0.51, terrace + 0.02, frontZ - 0.3],
      [x1 + 0.5, terrace + 0.39, frontZ + 0.39],
      edge,
    );
    if (!detail) continue;
    for (let i = 0; i <= 7; i++) {
      const x = x0 + ((x1 - x0) * i) / 7;
      box(
        out,
        'steel',
        [x - 0.064, terrace - 5.54, frontZ - 0.085],
        [x + 0.064, terrace, frontZ + 0.1],
        edge,
      );
    }
  }
  // The gallery bridge reaches west above the separate public Culture Street passage.
  box(out, 'concrete', [-43.5, 4.23, -39.25], [-29.18, 10.92, -4.3], wall);
  box(out, 'sideGlass', [-42.98, 4.72, -4.44], [-29.66, 10.49, -4.17], side);
  box(out, 'steel', [-43.82, 10.61, -39.57], [-28.86, 11.15, -3.98], dark);
  box(out, 'steel', [-43.82, 4.13, -39.34], [-28.86, 4.34, -4.02], dark);
  if (detail) {
    for (const x of [-42.7, -39.54, -36.25, -32.93, -29.5]) {
      beam(out, 'steel', [x, 4.72, -4.08], [x, 10.6, -4.08], 0.085, 0.092, edge);
    }
    for (const x of [-42.87, -29.47]) {
      box(out, 'steel', [x - 0.27, -1.04, -38.75], [x + 0.27, 4.26, -38.2], dark);
      box(out, 'steel', [x - 0.27, -1.04, -24.52], [x + 0.27, 4.26, -23.98], dark);
    }
  }
}

function buildAkm(out, detail) {
  operaGround(out, detail);
  backstage(out, detail);
  operaFacade(out, detail);
  operaSphere(out, detail);
  cultureStreet(out, detail);
}
export const buildSkyline = layered((out) => buildAkm(out, 0));
export const buildDistrict = layered((out) => buildAkm(out, 1));
export const buildStreet = layered((out) => buildAkm(out, 2));
export const buildCloseup = layered((out) => buildAkm(out, 3));
