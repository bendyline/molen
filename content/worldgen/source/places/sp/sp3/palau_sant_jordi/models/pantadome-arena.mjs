/** Main Palau Sant Jordi arena shell with ceramic panels and exposed zinc roof bands. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ground: { graph: 'stone_travertine', slot: 'foundation', roughness: 0.87, metallic: 0 },
  roof: { graph: 'tile_glazed', slot: 'roof', roughness: 0.61, metallic: 0.06 },
  zinc: { graph: 'metal_standing_seam', slot: 'trim', roughness: 0.55, metallic: 0.18 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.88, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
};
const ceramic = [0.315, 0.307, 0.268],
  silver = [0.55, 0.571, 0.524];
const stone = [0.67, 0.656, 0.596],
  dark = [0.17, 0.249, 0.245],
  baseBrick = [0.459, 0.361, 0.294];
const tint = (rgb, m) => rgb.map((v) => v * m);
const face = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
const shellRows = [
  [1, 10.44, 2.3],
  [0.951, 15.3, 3.15],
  [0.869, 20.1, 3.7],
  [0.764, 25.8, 3.5],
  [0.643, 31.3, 3.05],
  [0.512, 36.7, 2.54],
  [0.371, 40.6, 1.7],
  [0.228, 43.05, 0.85],
  [0.128, 43.9, 0.38],
  [0.049, 44.29, 0.12],
  [0.017, 44.41, 0.025],
];
const squircle = (value) => Math.sign(value) * Math.pow(Math.abs(value), 0.715);
function ring(angle, scale, y, relief = 0) {
  return [
    63 * scale * squircle(Math.cos(angle)),
    y + relief * (0.56 + 0.44 * Math.cos(4 * angle)),
    -70 * scale * squircle(Math.sin(angle)),
  ];
}
function roof(out, tier) {
  const selects =
    tier === 'skyline'
      ? [0, 2, 4, 6, 8, 10]
      : tier === 'district'
        ? [0, 1, 2, 4, 5, 6, 7, 8, 10]
        : shellRows.map((_, i) => i);
  const sides = tier === 'master' ? 72 : tier === 'district' ? 44 : 24;
  const point = (i, s, lift = 0) => ring((2 * Math.PI * i) / sides, s[0], s[1] + lift, s[2]);
  for (let j = 0; j < selects.length - 1; j++) {
    const base = shellRows[selects[j]],
      up = shellRows[selects[j + 1]];
    for (let i = 0; i < sides; i++) {
      const color = tint(ceramic, 0.91 + ((i * 3 + j * 7) % 12) * 0.014);
      const silverZone =
        (j === 0 || j === 3 || j === 6) && (i % (sides / 4) === 0 || i % (sides / 4) === 1);
      face(
        out,
        silverZone ? 'zinc' : 'roof',
        [point(i, base), point(i + 1, base), point(i + 1, up), point(i, up)],
        silverZone ? tint(silver, 0.72) : color,
      );
    }
  }
  const eaveTop = shellRows[0];
  const eaveBottom = [eaveTop[0], 10.34, 0];
  for (let i = 0; i < sides; i++) {
    face(
      out,
      'zinc',
      [point(i, eaveBottom), point(i + 1, eaveBottom), point(i + 1, eaveTop), point(i, eaveTop)],
      tint(silver, 0.7),
    );
  }
  const cap = Array.from({ length: sides }, (_, i) => point(i, shellRows.at(-1)));
  out.addConvexPolygon('roof', 'palette:#ffffff', cap, [0, 1, 0], ([x, , z]) => [x, z], ceramic);
  const bands =
    tier === 'master'
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
      : tier === 'district'
        ? [1, 2, 4, 5, 6, 8]
        : [2, 4, 6];
  for (const j of bands) {
    const s = shellRows[j];
    const edge = [s[0] - 0.004, s[1] + 0.42, s[2]];
    const outer = [s[0] + 0.009, s[1] + 0.12, s[2]];
    for (let i = 0; i < sides; i++) {
      face(
        out,
        'zinc',
        [point(i, outer), point(i + 1, outer), point(i + 1, edge), point(i, edge)],
        tint(silver, 0.81 + 0.075 * (j % 3)),
      );
    }
  }
  box(out, 'zinc', [-4.8, 43.75, -9], [4.8, 44.42, 9], tint(silver, 0.83));
  const strips = tier === 'master' ? 10 : tier === 'district' ? 6 : 3;
  for (let i = 0; i < strips; i++) {
    const x = -4.37 + (8.74 * i) / strips;
    box(
      out,
      'glass',
      [x, 44.4, -8.65],
      [x + 8.74 / strips - 0.11, 45, 8.65],
      tint(dark, 0.89 + 0.08 * (i % 4)),
    );
  }
}
function base(out, tier) {
  const n = tier === 'master' ? 64 : tier === 'district' ? 32 : 16;
  const layer = (y, s) => Array.from({ length: n }, (_, i) => ring((2 * Math.PI * i) / n, s, y));
  loft(out, 'ground', [layer(0, 1.032), layer(1.08, 1.032)], stone);
  loft(out, 'brick', [layer(1.08, 0.966), layer(10.59, 0.966)], baseBrick);
  loft(out, 'ground', [layer(9.49, 0.975), layer(10.82, 1.005)], tint(stone, 0.91));
  for (const sign of [-1, 1]) {
    const z = sign * 65.9;
    box(out, 'wall', [-34.2, 0, z - 4], [34.2, 1.15, z + 4], tint(stone, 0.9));
    box(out, 'glass', [-31.2, 1.15, z - 4], [31.2, 7.65, z + 4], tint(dark, 0.89));
    box(out, 'wall', [-34, 7.65, z - 4.9], [34, 9.59, z + 4.9], stone);
    if (tier !== 'skyline') {
      const bays = tier === 'master' ? 28 : 12;
      for (let i = 0; i < bays; i++) {
        const x = -30.9 + (61.8 * i) / bays;
        const front = z + sign * 4;
        box(
          out,
          'zinc',
          [x, 1.17, front - 0.09],
          [x + 0.11, 7.64, front + 0.09],
          tint(silver, 0.81),
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 59;
    box(out, 'wall', [x - 4, 0, -41], [x + 4, 1.1, 41], stone);
    box(out, 'glass', [x - 3.2, 1.1, -37], [x + 3.2, 5.9, 37], tint(dark, 0.86));
    box(out, 'wall', [x - 4, 5.9, -41], [x + 4, 7.12, 41], tint(stone, 0.92));
  }
  const steps = tier === 'master' ? 10 : tier === 'district' ? 7 : 4;
  for (let j = 0; j < steps; j++) {
    const t = j / steps,
      v = (j + 1) / steps;
    box(
      out,
      'ground',
      [-37, 0, 73.82 + 13.58 * t],
      [37, 1.37 * (1 - t), 73.82 + 13.58 * v],
      tint(stone, 0.95 + 0.02 * (j % 4)),
    );
  }
  box(out, 'ground', [-36.6, 0, 67.2], [36.6, 1.37, 73.82], stone);
}
function asset(out, tier) {
  base(out, tier);
  roof(out, tier);
}
export const buildMaster = (out) => asset(out, 'master');
export const buildDistrict = (out) => asset(out, 'district');
export const buildSkyline = (out) => asset(out, 'skyline');
