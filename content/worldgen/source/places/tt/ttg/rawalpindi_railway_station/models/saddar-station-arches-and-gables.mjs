/** The Saddar station's stone arcade, green cross-gables and rear platform cover. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  gable,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['doors'];

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  wall: { graph: 'stone_sandstone', slot: 'wall', metallic: 0, roughness: 0.87 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.17, roughness: 0.72 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.68 },
  doors: {
    localRef: 'palette:#ffffff',
    name: 'recessed dark arcade and timber doors',
    slot: 'door',
    metallic: 0,
    roughness: 0.7,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'smoke grey station windows',
    slot: 'window',
    metallic: 0.09,
    roughness: 0.48,
  },
};

const wall = [0.7, 0.59, 0.43],
  lighter = [0.81, 0.71, 0.52];
const coping = [0.74, 0.66, 0.5],
  shade = [0.45, 0.39, 0.3];
const green = [0.25, 0.38, 0.31],
  greenDark = [0.19, 0.31, 0.25];
const doors = [0.27, 0.25, 0.21],
  glass = [0.24, 0.29, 0.28];
const paving = [0.64, 0.6, 0.5],
  lead = [0.43, 0.46, 0.41];

function face(out, slot, points, direction, color) {
  const first = normalFor(...points.slice(0, 3));
  const p =
    first.reduce((sum, n, i) => sum + n * direction[i], 0) < 0 ? [...points].reverse() : points;
  const normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, p, normal, color);
}

function crossGable(out, x, z0, z1, width, eave, rise, tier) {
  const x0 = x - width / 2,
    x1 = x + width / 2;
  const ridge = eave + rise;
  const ends = [
    [x0, eave, z1],
    [x1, eave, z1],
    [x, ridge, z1],
  ];
  face(out, 'wall', ends, [0, 0, 1], wall);
  face(
    out,
    'wall',
    [
      [x0, eave, z0],
      [x1, eave, z0],
      [x, ridge, z0],
    ],
    [0, 0, -1],
    shade,
  );
  for (const side of [-1, 1]) {
    const low = x + side * (width / 2 + 0.38);
    const outside = z1 + 0.34;
    face(
      out,
      'roof',
      [
        [low, eave, z0 - 0.31],
        [x, ridge + 0.28, z0 - 0.31],
        [x, ridge + 0.28, outside],
        [low, eave, outside],
      ],
      [side, 1, 0],
      side < 0 ? green : greenDark,
    );
    face(
      out,
      'trim',
      [
        [low, eave, outside],
        [x, ridge + 0.28, outside],
        [x, ridge + 0.04, outside],
        [low, eave - 0.24, outside],
      ],
      [0, 0, 1],
      lighter,
    );
  }
  if (tier > 0) {
    box(
      out,
      'wall',
      [x - 1.35, eave + 0.34, z1 - 0.1],
      [x + 1.35, eave + 2.07, z1 + 0.15],
      lighter,
    );
    box(
      out,
      'glass',
      [x - 0.75, eave + 0.63, z1 + 0.12],
      [x + 0.75, eave + 1.73, z1 + 0.22],
      glass,
    );
    box(out, 'wall', [x - 1.62, eave + 0.24, z1 + 0.1], [x + 1.62, eave + 0.5, z1 + 0.26], coping);
  }
}

function arcade(out, tier, bounds, n, main) {
  const [x0, x1, z, ceiling] = bounds;
  const spacing = (x1 - x0) / n,
    side = spacing * (main ? 0.35 : 0.34);
  const floor = 0.48,
    spring = main ? 4.8 : 3.9,
    rise = main ? 2.55 : 2.08;
  const depth = main ? 4.4 : 2.6;
  const steps = [3, 6, 11][tier];
  box(out, 'doors', [x0, floor, z - depth - 0.1], [x1, ceiling - 0.3, z - depth], doors);
  for (let bay = 0; bay < n; bay++) {
    const center = x0 + spacing * (bay + 0.5);
    const edge = x0 + bay * spacing;
    const rib = side + 0.29;
    box(out, 'wall', [edge, floor, z - depth - 0.03], [center - side, ceiling, z], wall);
    if (bay === n - 1)
      box(out, 'wall', [center + side, floor, z - depth - 0.03], [x1, ceiling, z], wall);
    else
      box(
        out,
        'wall',
        [center + side, floor, z - depth - 0.03],
        [edge + spacing, ceiling, z],
        wall,
      );
    const ring = (t, radius, offset, zz) => [
      center - radius * Math.cos(t),
      spring + (rise + offset) * Math.sin(t),
      zz,
    ];
    for (let i = 0; i < steps; i++) {
      const a = (i * Math.PI) / steps,
        b = ((i + 1) * Math.PI) / steps;
      const a0 = ring(a, side, 0, z),
        b0 = ring(b, side, 0, z);
      const a1 = ring(a, rib, 0.29, z),
        b1 = ring(b, rib, 0.29, z);
      face(out, 'wall', [a0, b0, b1, a1], [0, 0, 1], i % 3 === 0 ? coping : lighter);
      face(out, 'wall', [a1, b1, [b1[0], ceiling, z], [a1[0], ceiling, z]], [0, 0, 1], wall);
      if (tier > 0)
        face(
          out,
          'wall',
          [a0, b0, ring(b, side, 0, z - depth), ring(a, side, 0, z - depth)],
          [0, -1, 0],
          shade,
        );
    }
    if (tier > 0) {
      for (const s of [-1, 1]) {
        const post = center + s * (side + 0.12);
        box(out, 'wall', [post - 0.16, floor, z - 0.22], [post + 0.16, spring, z + 0.06], lighter);
        box(
          out,
          'wall',
          [post - 0.26, spring - 0.2, z - 0.15],
          [post + 0.26, spring + 0.08, z + 0.16],
          coping,
        );
      }
      box(
        out,
        'glass',
        [center - 0.63, 2.69, z - depth + 0.01],
        [center + 0.63, 3.42, z - depth + 0.08],
        glass,
      );
    }
  }
  box(
    out,
    'wall',
    [x0 - 0.12, ceiling - 0.11, z - 0.25],
    [x1 + 0.12, ceiling + 0.29, z + 0.38],
    coping,
  );
}

function platform(out, tier) {
  box(out, 'plinth', [-73, 0, -38], [72, 0.38, -17], paving);
  const z0 = -37,
    z1 = -18,
    slope = [
      [-72, 7.2, z0],
      [71, 7.2, z0],
      [71, 8.9, z1],
      [-72, 8.9, z1],
    ];
  face(out, 'roof', slope, [0, 1, 0], lead);
  face(
    out,
    'trim',
    [
      [-72, 6.93, z0],
      [71, 6.93, z0],
      [71, 7.2, z0],
      [-72, 7.2, z0],
    ],
    [0, 0, -1],
    greenDark,
  );
  if (tier > 0) {
    for (let i = 0; i < (tier === 2 ? 14 : 8); i++) {
      const x = -69 + i * (138 / (tier === 2 ? 13 : 7));
      box(out, 'trim', [x - 0.13, 0.38, -35.9], [x + 0.13, 7.2, -35.64], lead);
      box(out, 'trim', [x - 0.19, 6.9, -36.2], [x + 0.19, 7.13, -18.5], shade);
    }
  }
}

function build(out, tier) {
  box(out, 'plinth', [-83, 0, -20.4], [83, 0.48, 20.8], paving);
  box(out, 'wall', [-81.3, 0.48, -19.4], [80.8, 10.9, 7.0], wall);
  gable(out, -81.75, 81.27, -19.8, 7.46, 10.9, 3.55, green);
  box(out, 'wall', [-18.8, 0.48, 5.9], [18.8, 12.3, 13.15], wall);
  crossGable(out, 0, -7.0, 15.45, 19.2, 12.3, 7.4, tier);
  arcade(out, tier, [-19, 19, 18.1, 9.12], tier === 0 ? 3 : 5, true);
  box(out, 'wall', [-19.0, 9.08, 13.1], [19.0, 10.73, 18.12], wall);
  box(out, 'roof', [-20.1, 10.6, 13.2], [20.1, 11.11, 19.23], green);
  box(out, 'wall', [-9.0, 11.25, 15.34], [9.0, 12.57, 15.6], lighter);
  for (const side of [-1, 1]) {
    const wing = side * 51.05,
      gableX = side * 54;
    box(out, 'wall', [wing - 31.1, 7.8, 6.7], [wing + 31.1, 10.31, 12.35], wall);
    arcade(out, tier, [wing - 31.1, wing + 31.1, 12.46, 7.8], [4, 7, 9][tier], false);
    box(out, 'roof', [wing - 31.43, 10.03, 7.0], [wing + 31.38, 10.38, 13.0], greenDark);
    box(out, 'wall', [gableX - 6, 8.42, 8.9], [gableX + 6, 11.47, 13.1], lighter);
    crossGable(out, gableX, 0.5, 13.1, 12, 11.47, 4.78, tier);
    if (tier > 0) {
      for (let i = 0; i < (tier === 2 ? 12 : 6); i++) {
        const x = wing - 27 + i * (54 / (tier === 2 ? 11 : 5));
        box(out, 'glass', [x - 1.22, 8.35, -19.54], [x + 1.22, 9.54, -19.36], glass);
      }
      box(out, 'wall', [wing - 31.1, 1.47, 12.3], [wing + 31.1, 1.69, 12.51], coping);
    }
  }
  platform(out, tier);
}

export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => build(out, 2), { over: LAYERS });
