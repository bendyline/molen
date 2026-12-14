/** The two stepped towers and retail block at Carrera 5 and Calle 19. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.17 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue-grey tower glazing',
    roughness: 0.35,
    metallic: 0.15,
  },
  entry: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'shadowed Carrera 5 retail frontage',
    roughness: 0.52,
    metallic: 0.08,
  },
};

const cement = [0.63, 0.61, 0.56];
const cladding = [0.58, 0.6, 0.59];
const frame = [0.65, 0.66, 0.64];
const reveal = [0.19, 0.24, 0.26];
const slate = [0.30, 0.37, 0.39];
const roof = [0.42, 0.42, 0.39];
const panes = [
  [0.25, 0.36, 0.41],
  [0.29, 0.41, 0.46],
  [0.32, 0.42, 0.45],
  [0.30, 0.40, 0.43],
];

const rectangle = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// Building outline and tier edges are fitted to the clipped building records and 2025
// orthophoto. Above-datum roof terraces use IDECA surface spot heights, in metres.
const wholeBase = [
  [-36.4, -26.17], [32.5, -36.24], [32.41, -24.65], [28.45, -24.65],
  [28.39, -14.0], [32.34, -14.0], [32.07, 19.3], [23.9, 19.6],
  [23.85, 26.8], [8.01, 27.1], [8.16, -7.26], [-12.78, -7.02],
  [-12.74, 28.36], [-36.63, 28.45],
];
const retailFront = [[-36.4, -26.17], [32.5, -36.24], [32.25, -8.0], [-36.46, -8.0]];
const retailLower = [
  retailFront[0], retailFront[1], [32.41, -24.65], [28.45, -24.65], [28.39, -14.0],
  [32.34, -14.0], retailFront[2], retailFront[3],
];
const northRear = rectangle(-36.1, -13.0, -8.3, 28.1);
const southRear = rectangle(8.17, 31.85, -8.1, 18.95);

const northTiers = [
  [rectangle(-35.75, -13.2, -20.35, 25.1), 14.4, 50.7],
  [[[-35.6, -20.35], [-13.17, -20.33], [-13.22, 8.91], [-27.88, 8.96],
    [-27.92, 17.05], [-35.65, 17.14]], 50.68, 70.42],
  [rectangle(-35.6, -13.15, -20.35, 8.87), 70.4, 90.48],
  [[[-35.66, -20.35], [-13.15, -20.33], [-13.16, -7.54], [-27.65, -7.54],
    [-27.69, .52], [-35.63, .72]], 90.46, 111.42],
  [rectangle(-35.66, -13.15, -20.35, -7.54), 111.4, 134.85],
  [rectangle(-35.66, -19.2, -20.35, -7.55), 134.83, 164.15],
];

const southTiers = [
  [19.10, 42.63], [5.88, 71.329], [-1.06, 100.489], [-7.34, 129.372],
  [-13.77, 157.955], [-20.17, 183.175], [-26.25, 205.625],
].map(([retreat, top], index, levels) => [
  rectangle(8.37, 22.0, -31.78, retreat), index ? levels[index - 1][1] - 0.02 : 10.0, top,
]);

const surfacePoint = ([x1, z1], [x2, z2], u, y, depth = 0) => {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  return [x1 + dx * u + depth * dz / length, y, z1 + dz * u - depth * dx / length];
};

function face(out, material, points, color) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), color);
}

function cap(out, ring, y, material, color, up) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const vertices = indices.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    if ((normalFor(...vertices)[1] > 0) !== up) vertices.reverse();
    out.addTriangle(material, 'palette:#ffffff', vertices, normalFor(...vertices), [[0, 0], [1, 0], [1, 1]], color);
  }
}

function span(out, material, edge, a, b, low, high, color, depth = 0) {
  const at = (u, y) => surfacePoint(...edge, u, y, depth);
  face(out, material, [at(b, low), at(a, low), at(a, high), at(b, high)], color);
}

function prism(out, ring, low, high, material, color, roofColor = roof) {
  for (let i = 0; i < ring.length; i++) {
    span(out, material, [ring[i], ring[(i + 1) % ring.length]], 0, 1, low, high, color);
  }
  cap(out, ring, high, 'roof', roofColor, true);
  cap(out, ring, low, material, color, false);
}

function curtain(out, ring, low, high, detail, phase) {
  if (high - low < 1.6) return;
  for (let side = 0; side < ring.length; side++) {
    const a = ring[side];
    const b = ring[(side + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const edge = [a, b];
    const rows = detail === 'master' ? Math.max(1, Math.round((high - low) / 3.45)) :
      detail === 'district' ? Math.min(4, Math.ceil((high - low) / 5)) : 1;
    const columns = Math.max(1, Math.ceil(length / ({ master: 2.8, district: 7.5, skyline: 100 })[detail]));
    const period = (high - low) / rows;
    for (let i = 0; i < columns; i++) {
      const left = (i + .06) / columns;
      const right = (i + .94) / columns;
      for (let row = 0; row < rows; row++) {
        const y = low + row * period;
        // Keep the occupied North curtain continuous. Some outer bands of the South
        // exterior still show dark, recessed structure while its fit-out continues.
        const open = phase === 'south' && y > 112 && side === 2;
        const glass = open ? reveal : panes[(i * 3 + row + side + (phase === 'south' ? 1 : 0)) % panes.length];
        span(out, 'glass', edge, left, right, y + .24, y + period - .23, glass, .045);
      }
    }
    span(out, 'frame', edge, 0, 1, high - .42, high, frame, .075);
  }
}

function tower(out, levels, detail, phase) {
  for (const [ring, low, high] of levels) {
    prism(out, ring, low, high, 'wall', detail === 'skyline' ? slate : cladding);
    if (detail !== 'skyline') curtain(out, ring, low + .1, high - .41, detail, phase);
  }
}

function podium(out, detail) {
  // The Carrera frontage is almost level. The rear and the open recess fall 1–3 m.
  // The footing follows the built edges and leaves the surveyed court open at grade.
  prism(out, wholeBase, -4.2, 0.1, 'podium', cement, cement);
  prism(out, retailLower, -.34, 4.84, 'wall', cladding, cement);
  prism(out, retailFront, 4.82, 12.9, 'wall', cladding, cement);
  // Open-sided public gallery from the Calle 19 sidewalk to the inset commercial doors.
  const southSill = [[28.45,-24.65],[32.41,-24.65],[32.34,-14.0],[28.39,-14.0]];
  prism(out, southSill, -4.2, -.63, 'podium', cement, cement);
  span(out, 'entry', [southSill[0],southSill[3]], .045, .955, -.58, 3.65, reveal, .07);
  span(out, 'glass', [southSill[3],southSill[2]], .07, .95, -.54, 3.54, panes[1], .05);
  span(out, 'glass', [southSill[1],southSill[0]], .09, .95, -.52, 3.57, panes[0], .05);
  span(out, 'entry', [retailFront[1],retailFront[2]], .403, .794, 4.84, 5.92, reveal, .11);
  prism(out, northRear, .08, 15.19, 'wall', cement);
  prism(out, southRear, .08, 6.13, 'wall', cladding);
  const street = [retailFront[0], retailFront[1]];
  const entranceCount = detail === 'master' ? 19 : detail === 'district' ? 11 : 4;
  span(out, 'entry', street, .027, .975, -.21, 4.75, reveal, .13);
  span(out, 'frame', street, .014, .986, 4.73, 5.12, frame, .19);
  span(out, 'glass', street, .016, .987, 6.36, 11.1, panes[1], .08);
  for (let i = 0; i < entranceCount; i++) {
    const u = (i + .5) / entranceCount;
    const mid = surfacePoint(...street, u, 0, .16);
    box(out, 'wall', [mid[0] - .19, -.20, mid[2] - .14], [mid[0] + .19, 4.85, mid[2] + .16], cement);
    span(out, 'glass', street, u - .20 / entranceCount, u + .20 / entranceCount, .12, 3.35, panes[i % panes.length], .16);
  }
  const side = [retailFront[1], retailFront[2]];
  span(out, 'glass', side, .10, .34, -.21, 3.45, panes[1], .075);
  span(out, 'glass', side, .846, .96, -.48, 3.36, panes[0], .075);
  span(out, 'glass', side, .08, .97, 6.38, 10.92, panes[2], .08);
  span(out, 'entry', [southRear[1], southRear[2]], .07, .74, -.68, 3.94, reveal, .10);
}

function build(out, detail) {
  podium(out, detail);
  tower(out, northTiers, detail, 'north');
  tower(out, [[rectangle(-13.06, -2.97, -27.7, -7.43), 11.5, 128.60],
    [rectangle(-2.97, 8.37, -20.3, -7.4), 11.5, 77.63]], detail, 'north');
  tower(out, southTiers, detail, 'south');
  prism(out, rectangle(13.3, 18.0, -31.53, -26.51), 205.60, 214.97, 'wall', cement);
}

export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
