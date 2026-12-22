import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.86, metallic: 0 },
  pale: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  lead: { graph: 'metal_painted', slot: 'roof', roughness: 0.71, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-green entrance glazing',
    slot: 'window',
    roughness: 0.43,
    metallic: 0.07,
  },
  green: {
    localRef: 'palette:#ffffff',
    name: 'roof garden surface',
    slot: 'roof',
    roughness: 0.96,
    metallic: 0,
  },
  step: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const red = [0.51, 0.285, 0.2];
const brickShadow = [0.41, 0.257, 0.2];
const metal = [0.35, 0.38, 0.4];
const seam = [0.43, 0.45, 0.46];
const dark = [0.205, 0.27, 0.28];
const ground = [0.63, 0.57, 0.47];
const seat = [0.64, 0.45, 0.36];
const plants = [0.42, 0.49, 0.32];

function face(out, slot, vertices, color) {
  quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
}

function shellPoint(hall, fraction, factor, y) {
  const [x, z, width, length, angle] = hall;
  const theta = -Math.PI * 2 * fraction;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const across = (Math.sign(c) * Math.sqrt(Math.abs(c)) * width * factor) / 2;
  const along = (Math.sign(s) * Math.sqrt(Math.abs(s)) * length * factor) / 2;
  return [
    x + across * Math.cos(angle) - along * Math.sin(angle),
    y,
    z + across * Math.sin(angle) + along * Math.cos(angle),
  ];
}

function shell(out, slot, hall, profile, count, color) {
  const rings = profile.map(([height, factor]) =>
    Array.from({ length: count }, (_, i) => shellPoint(hall, i / count, factor, height)),
  );
  loft(out, slot, rings, color);
}

const halls = [
  [-65, 1, 85, 51, -0.06, 32],
  [1, -55, 54, 72, -0.11, 25.6],
  [62, -8, 64, 46, 0.05, 22.2],
];

function hall(out, config, detail) {
  const [x, z, width, length, , height] = config;
  const count = [12, 20, 40][detail];
  shell(
    out,
    'brick',
    config,
    [
      [0, 0.88],
      [5.6, 0.91],
      [8.9, 0.88],
    ],
    count,
    red,
  );
  const profile = [
    [8.7, 0.94],
    [11.3, 1],
    [height * 0.7, 0.96],
    [height * 0.83, 0.87],
    [height * 0.95, 0.64],
    [height, 0.32],
  ];
  const roof = detail === 0 ? [profile[0], profile[1], profile[3], profile[5]] : profile;
  shell(out, 'lead', config, roof, count, metal);
  if (detail) {
    const zFront = z + length * 0.408;
    const facadeWidth = width * 0.66;
    box(
      out,
      'brick',
      [x - facadeWidth / 2, 0, zFront - 1.8],
      [x + facadeWidth / 2, 7.8, zFront + 4.5],
      red,
    );
    box(
      out,
      'pale',
      [x - facadeWidth / 2 - 0.7, 7.5, zFront - 0.2],
      [x + facadeWidth / 2 + 0.7, 8.08, zFront + 5.2],
      ground,
    );
    const openings = detail === 2 ? 11 : 5;
    for (let i = 0; i < openings; i++) {
      const middle = x + facadeWidth * ((i + 0.5) / openings - 0.5);
      const h = (facadeWidth / openings) * 0.34;
      box(out, 'glass', [middle - h, 1.06, zFront + 4.49], [middle + h, 6.24, zFront + 4.54], dark);
    }
  }
  if (detail === 2) {
    for (let i = 0; i < 26; i++) {
      for (let j = 1; j < profile.length; j++) {
        const [y0, scale0] = profile[j - 1];
        const [y1, scale1] = profile[j];
        tube(
          out,
          'lead',
          shellPoint(config, i / 26, scale0, y0 + 0.034),
          shellPoint(config, i / 26, scale1, y1 + 0.034),
          0.052,
          seam,
          4,
        );
      }
    }
  }
}

function caveaPoint(angle, radius, y) {
  return [radius * Math.sin(angle), y, 32.5 - radius * Math.cos(angle)];
}

function cavea(out, detail) {
  const tiers = [3, 6, 13][detail];
  const segments = [8, 16, 32][detail];
  const spread = 1.34;
  for (let tier = 0; tier < tiers; tier++) {
    const inner = 13.5 + (tier * 27.0) / tiers;
    const outer = 13.5 + ((tier + 1) * 27.0) / tiers;
    const low = 0.5 + (tier * 6.5) / tiers;
    const high = 0.5 + ((tier + 1) * 6.5) / tiers;
    for (let i = 0; i < segments; i++) {
      const start = -spread + (2 * spread * i) / segments;
      const end = -spread + (2 * spread * (i + 1)) / segments;
      const paved = detail === 2 && (i === 6 || i === 15 || i === 24);
      face(
        out,
        'step',
        [
          caveaPoint(end, outer, high),
          caveaPoint(start, outer, high),
          caveaPoint(start, inner, high),
          caveaPoint(end, inner, high),
        ],
        paved ? ground : seat,
      );
      face(
        out,
        'brick',
        [
          caveaPoint(start, inner, low),
          caveaPoint(end, inner, low),
          caveaPoint(end, inner, high),
          caveaPoint(start, inner, high),
        ],
        paved ? ground : brickShadow,
      );
    }
  }
  box(out, 'step', [-12.0, 0, 32.2], [12.0, 1.28, 45.25], ground);
  box(out, 'brick', [-30, 0, 44.8], [30, 2.33, 54.0], red);
  box(out, 'pale', [-30.3, 2.14, 44.5], [30.3, 2.38, 54.35], ground);
  if (detail) {
    for (const x of [-13, 13]) {
      tube(out, 'lead', [x, 1.32, 43], [x, 7.6, 43], 0.16, metal, 5);
      box(out, 'lead', [x - 0.74, 6.87, 42.4], [x + 0.74, 7.61, 43.25], metal);
    }
  }
}

function auditorium(out, detail) {
  box(out, 'step', [-106, 0, -74], [91, 0.44, 57.5], ground);
  box(out, 'brick', [-106, 0, -78], [-101, 4.15, 40], red);
  box(out, 'brick', [72, 0, -75.0], [91, 4.48, 11], red);
  box(out, 'green', [72, 4.34, -75.5], [91.4, 4.56, 11.3], plants);
  box(out, 'brick', [-100, 0, -74.5], [-24.8, 4.05, -54], red);
  box(out, 'green', [-100.4, 3.9, -74.6], [-24.7, 4.16, -54], plants);
  for (const config of halls) hall(out, config, detail);
  cavea(out, detail);
}

export const buildMaster = layered(
  function buildMaster(out) {
    auditorium(out, 2);
  },
  { grade: 0 },
);
export const buildDistrict = layered(
  function buildDistrict(out) {
    auditorium(out, 1);
  },
  { grade: 0 },
);
export const buildSkyline = layered(
  function buildSkyline(out) {
    auditorium(out, 0);
  },
  { grade: 0 },
);
