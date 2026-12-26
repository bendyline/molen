/** AKM's recessed Taksim façade, opera hall and stepped Culture Street blocks. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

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
    baseColorFactor: [1, 1, 1, 0.3],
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
const wall = rgb('b3ab9d');
const edge = rgb('777c79');
const dark = rgb('424747');
const silver = rgb('cfc8b8');
const shadeSilver = rgb('bdb5a3');
const fin = rgb('b3aa97');
const galleryDark = rgb('4b4844');
const gallerySlat = rgb('66615a');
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
// Entrance canopy: left and right end and its top, measured in an open photograph.
const canopy = [-19, 10.4, 3.1];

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
  // The entrances sit below a thin dark canopy, which stands to the left of the middle.
  const [cx0, cx1, cy] = canopy;
  box(out, 'steel', [cx0, cy - 0.4, -6.02], [cx1, cy, -2.12], dark);
  if (!detail) return;
  const count = detail >= 2 ? 14 : 7;
  for (let i = 0; i <= count; i++) {
    const x = cx0 + 0.3 + ((cx1 - cx0 - 0.6) * i) / count;
    box(out, 'steel', [x - 0.069, lobbyFloor, -4.74], [x + 0.069, cy - 0.4, glazingZ + 1.19], dark);
  }
  // Behind the first 25 m the smooth stone of both side walls turns into upright ribs.
  const ribs = detail >= 2 ? 14 : 7;
  for (const side of [-1, 1])
    for (let i = 0; i < ribs; i++) {
      const z = -25.9 - (i * 23.2) / ribs,
        half = 0.28 * (14 / ribs);
      const [a, b] = side < 0 ? [-x - 0.42, -x] : [x, x + 0.42];
      if (side < 0 && z < -38.3) continue;
      box(out, 'stone', [a, -2.05, z - half * 2], [b, 24.6, z], limestone);
    }
  if (detail >= 2) nameLetters(out);
  for (const x of [-18.2, 18.2]) {
    box(out, 'paving', [x - 4.7, 0.05, -5.44], [x + 4.7, 0.11, -0.22], rgb('6d706a'));
  }
}

// The name above the entrance, drawn with straight strokes: x0, y0, x1, y1 in a unit square.
const strokes = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.2, 0.34, 0.8, 0.34],
  ],
  T: [
    [0.5, 0, 0.5, 1],
    [0, 1, 1, 1],
  ],
  Ü: [
    [0.08, 1, 0.08, 0.1],
    [0.08, 0.05, 0.92, 0.05],
    [0.92, 0.1, 0.92, 1],
    [0.25, 1.22, 0.4, 1.22],
    [0.6, 1.22, 0.75, 1.22],
  ],
  R: [
    [0.08, 0, 0.08, 1],
    [0.08, 1, 0.85, 1],
    [0.85, 1, 0.85, 0.5],
    [0.08, 0.5, 0.85, 0.5],
    [0.4, 0.5, 0.95, 0],
  ],
  K: [
    [0.08, 0, 0.08, 1],
    [0.08, 0.45, 0.9, 1],
    [0.3, 0.6, 0.95, 0],
  ],
  L: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.05, 0.9, 0.05],
  ],
  M: [
    [0.05, 0, 0.05, 1],
    [0.05, 1, 0.5, 0.35],
    [0.5, 0.35, 0.95, 1],
    [0.95, 1, 0.95, 0],
  ],
  E: [
    [0.1, 0, 0.1, 1],
    [0.1, 0.95, 0.9, 0.95],
    [0.1, 0.5, 0.75, 0.5],
    [0.1, 0.05, 0.9, 0.05],
  ],
  Z: [
    [0.05, 0.95, 0.95, 0.95],
    [0.9, 0.95, 0.1, 0.05],
    [0.05, 0.05, 0.95, 0.05],
  ],
  İ: [
    [0.5, 0, 0.5, 1],
    [0.4, 1.22, 0.6, 1.22],
  ],
};
function nameLetters(out) {
  const name = 'ATATÜRK KÜLTÜR MERKEZİ',
    x0 = -13.6,
    advance = 14.6 / name.length,
    width = advance * 0.74,
    height = 0.72,
    base = canopy[2] + 0.12;
  [...name].forEach((letter, i) => {
    (strokes[letter] ?? []).forEach(([a, b, c, d], j) => {
      const z = -2.3 + (j % 2) * 0.035;
      const at = (u, v) => [x0 + i * advance + u * width, base + v * height, z];
      beam(out, 'steel', at(a, b), at(c, d), 0.1, 0.1, silver);
    });
  });
}

function operaSphere(out, detail) {
  const sides = [13, 23, 36, 52][detail],
    bands = [5, 8, 12, 18][detail];
  // The hall stands on the lobby floor; the lower part of the ellipsoid is below it and not drawn.
  const lowest = Math.asin((lobbyFloor - 0.12 - 8.5) / 13.75);
  const rings = Array.from({ length: bands + 1 }, (_, i) => {
    const a = lowest + ((Math.PI / 2 - lowest) * i) / bands,
      radius = Math.max(Math.cos(a), 0.03);
    return radialRing(8.5 + 13.75 * Math.sin(a), 19.75 * radius, 19.6 * radius, sides, [0, -32.9]);
  });
  loft(out, 'ceramic', rings, red);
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
  const colCount = [12, 26, 40, 48][detail];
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
  // The panels alternate from bay to bay. They stand close together under the roof and further and
  // further apart towards the ground.
  const drops = [
    [0.35, 1.25, 2.2, 3.2, 4.3, 5.6, 7.2, 9.3, 12, 15.6, 19.4],
    [0.8, 1.72, 2.7, 3.75, 4.95, 6.4, 8.25, 10.6, 13.8, 17.5],
  ];
  const panelHeight = detail ? 0.56 : 1.05;
  for (let i = 0; i <= colCount; i++) {
    const x = x0 + ((x1 - x0) * i) / colCount;
    const web = detail ? 0.075 : 0.13;
    if (detail < 2)
      face(
        out,
        'steel',
        [
          [x - web, lobbyFloor, glazingZ + 0.22],
          [x + web, lobbyFloor, glazingZ + 0.22],
          [x + web, top, glazingZ + 0.22],
          [x - web, top, glazingZ + 0.22],
        ],
        [0, 0, 1],
        fin,
      );
    else box(out, 'steel', [x - web, lobbyFloor, glazingZ + 0.04], [x + web, top, glazingZ + 0.34], fin);
    if (i === colCount) continue;
    const next = x0 + ((x1 - x0) * (i + 1)) / colCount;
    const rows = drops[i % 2].filter((_, j) => detail || j % 2 === 0);
    for (const [j, drop] of rows.entries()) {
      const y = top - drop - panelHeight;
      const color = (i * 3 + j * 5) % 7 === 0 ? shadeSilver : silver;
      if (detail < 2)
        face(
          out,
          'steel',
          [
            [x, y, glazingZ + 0.5],
            [next, y, glazingZ + 0.5],
            [next, y + panelHeight, glazingZ + 0.5],
            [x, y + panelHeight, glazingZ + 0.5],
          ],
          [0, 0, 1],
          color,
        );
      else
        box(
          out,
          'steel',
          [x - 0.08, y, glazingZ + 0.28],
          [next + 0.08, y + panelHeight, glazingZ + 0.52],
          color,
        );
    }
  }
  if (!detail) return;
  // Public galleries with rounded fronts reach out on both sides of the hall.
  const parts = [0, 10, 18, 28][detail];
  for (const side of [-1, 1]) {
    const edge = Array.from({ length: parts + 1 }, (_, i) => {
      const a = (i / parts) * (Math.PI / 2);
      return [side * (26.8 - 17 * Math.sin(a)), -17.5 + 8.2 * Math.cos(a)];
    });
    const ring = [[side * 26.8, -48.2], ...edge, [side * 9.8, -20], [side * 20.8, -30], [side * 20.8, -48.2]];
    volume(out, 'stone', side > 0 ? ring : ring.toReversed(), 7.7, 8.3, limestone);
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
  // The dark gallery box stands over the lane into Culture Street: an open frame with the glass set
  // deep inside it. Under its inner part a slatted wall closes the space beside the opera hall.
  const [gx0, gx1, gy0, gy1, gBack, gFront] = [-43.6, -29.1, 4.1, 11.1, -39.4, -4];
  const glassLine = gFront - 1.7;
  box(out, 'steel', [gx0, gy0, gBack], [gx1, gy1, glassLine], galleryDark);
  box(out, 'steel', [gx0, gy1 - 0.55, glassLine], [gx1, gy1, gFront], galleryDark);
  box(out, 'steel', [gx0, gy0, glassLine], [gx1, gy0 + 0.55, gFront], galleryDark);
  box(out, 'steel', [gx0, gy0 + 0.55, glassLine], [gx0 + 0.55, gy1 - 0.55, gFront], galleryDark);
  box(out, 'steel', [gx1 - 1.5, gy0 + 0.55, glassLine], [gx1, gy1 - 0.55, gFront], galleryDark);
  box(
    out,
    'sideGlass',
    [gx0 + 0.55, gy0 + 0.55, glassLine],
    [gx1 - 1.5, gy1 - 0.55, glassLine + 0.08],
    side,
  );
  const wallX0 = -37.9,
    wallZ = -9.4;
  box(out, 'steel', [wallX0, -2.6, gBack + 0.4], [-28.02, gy0 + 0.1, wallZ], galleryDark);
  if (detail) {
    const bays = 6;
    for (let i = 1; i < bays; i++) {
      const x = gx0 + 0.55 + ((gx1 - gx0 - 2.05) * i) / bays;
      box(
        out,
        'steel',
        [x - 0.05, gy0 + 0.55, glassLine + 0.05],
        [x + 0.05, gy1 - 0.55, glassLine + 0.22],
        edge,
      );
    }
    for (let i = 0; i < 9; i++) {
      const x = wallX0 + 0.2 + i * 1.08;
      box(out, 'steel', [x, -2.5, wallZ - 0.05], [x + 0.5, gy0 + 0.05, wallZ + 0.3], gallerySlat);
    }
    for (const z of [-38.5, -24.3])
      box(out, 'steel', [gx0 + 0.1, -2.6, z - 0.28], [gx0 + 0.65, gy0 + 0.1, z + 0.28], galleryDark);
  }
}

function buildAkm(out, detail) {
  operaGround(out, detail);
  backstage(out, detail);
  operaFacade(out, detail);
  operaSphere(out, detail);
  cultureStreet(out, detail);
}
// The glass front is see-through, so what stands behind it needs no backs there.
const level = (detail, maxTriangles) =>
  layered(outward((out) => buildAkm(out, detail), { open: ['glass'], grade: -2, maxTriangles }));
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
