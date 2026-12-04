/** Four faceted masonry pavilions and five glazed, steel-framed academic bridges. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  panel: { graph: 'concrete_panel', slot: 'wall', roughness: 0.89, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.13 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.14 },
};

const panelColor = [0.695, 0.704, 0.663];
const shadow = [0.573, 0.601, 0.58];
const glazing = [0.214, 0.358, 0.408];
const light = [0.679, 0.744, 0.736];
const rail = [0.45, 0.51, 0.503];
const pavement = [0.556, 0.553, 0.517];
const roof = [0.564, 0.589, 0.566];
const ref = 'palette:#ffffff';
const tint = (color, k) => color.map((value) => value * k);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

const structures = [
  { x: -42, z: 26, rx: 27, rz: 23, h: 27.1, roofAngle: 1.6, shift: 3.6 },
  { x: 37, z: 28, rx: 24, rz: 21, h: 23.6, roofAngle: 0.5, shift: -3.1 },
  { x: -44, z: -29, rx: 21, rz: 17.5, h: 20.7, roofAngle: -1.4, shift: -2.3 },
  { x: 33.6, z: -29, rx: 24.3, rz: 19.8, h: 24.6, roofAngle: 0.9, shift: 4.5 },
];

const plan = [
  [-1, -0.58],
  [-0.8, -1],
  [0.67, -1],
  [1, -0.63],
  [1, 0.7],
  [0.66, 1],
  [-0.72, 1],
  [-1, 0.5],
].reverse();
const interpolate = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function pavilion(out, tier, d, number) {
  const { x, z, rx, rz, h, roofAngle, shift } = d;
  const master = tier === 'master';
  const detail = tier !== 'skyline';
  function corner(index, top) {
    const [dx, dz] = plan[index % plan.length];
    if (!top) return [x + rx * dx * 0.94, 0, z + rz * dz * 0.91];
    return [
      x + rx * dx + shift * dz,
      h + (3.1 * dx + 1.9 * dz) * roofAngle,
      z + rz * dz - shift * dx * 0.39,
    ];
  }
  for (let i = 0; i < plan.length; i++) {
    const a = corner(i, false);
    const b = corner(i + 1, false);
    const p = corner(i, true);
    const q = corner(i + 1, true);
    const outside = (u, v, offset = 0) => {
      const base = interpolate(a, b, u);
      const upper = interpolate(p, q, u);
      const result = interpolate(base, upper, v);
      const magnitude = Math.hypot(result[0] - x, result[2] - z);
      return [
        result[0] + (offset * (result[0] - x)) / magnitude,
        result[1],
        result[2] + (offset * (result[2] - z)) / magnitude,
      ];
    };
    const faces = master ? 9 : detail ? 5 : 1;
    const windows = (i + number * 2) % 5 < 2;
    for (let j = 0; j < faces; j++) {
      const u = j / faces;
      const v = (j + 1) / faces;
      panel(
        out,
        'foundation',
        [outside(u, 0), outside(v, 0), outside(v, 0.053), outside(u, 0.053)],
        pavement,
      );
      panel(
        out,
        'panel',
        [outside(u, 0.053), outside(v, 0.053), outside(v, 1), outside(u, 1)],
        tint(i % 2 === 1 ? panelColor : shadow, 0.9 + ((j * 7 + i * 19) % 9) * 0.018),
      );
      if (!windows) continue;
      const gap = detail ? 0.28 / faces : 0.05;
      const extent = i % 2 === 0 ? 0.9 : 0.66;
      panel(
        out,
        'glass',
        [
          outside(u + gap, 0.064, 0.075),
          outside(v - gap, 0.064, 0.075),
          outside(v - gap, extent, 0.075),
          outside(u + gap, extent, 0.075),
        ],
        tint(glazing, 0.9 + (j % 6) * 0.035),
      );
      if (detail) {
        for (const row of [0.29, 0.54]) {
          panel(
            out,
            'frame',
            [
              outside(u + gap, row, 0.095),
              outside(v - gap, row, 0.095),
              outside(v - gap, row + 0.008, 0.095),
              outside(u + gap, row + 0.008, 0.095),
            ],
            rail,
          );
        }
      }
    }
    const points = [p, q, [x, h + 0.4, z]];
    out.addTriangle(
      'roof',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      roof,
    );
  }
}

function bridge(out, tier, a, b, y, w, h) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const q = (u, v, k) => [
    a[0] + dx * u - (dz * w * k) / len,
    y + v,
    a[1] + dz * u + (dx * w * k) / len,
  ];
  const panes = tier === 'master' ? 10 : tier === 'district' ? 5 : 3;
  const detail = tier !== 'skyline';
  for (let i = 0; i < panes; i++) {
    const u = i / panes;
    const v = (i + 1) / panes;
    for (const side of [-1, 1]) {
      const panelPoints = [q(u, 0, side), q(v, 0, side), q(v, h, side), q(u, h, side)];
      panel(
        out,
        'glass',
        side > 0 ? panelPoints : panelPoints.reverse(),
        tint(glazing, 1.14 + (i % 4) * 0.05),
      );
      const k = side * 1.02;
      if (!detail) continue;
      const y1 = i % 2 === 0 ? 0.17 : h - 0.13;
      const y2 = h - y1;
      tube(out, 'frame', q(u, y1, k), q(v, y2, k), 0.071, light, 4);
      const floor = [q(u, h * 0.49, k), q(v, h * 0.49, k), q(v, h * 0.51, k), q(u, h * 0.51, k)];
      panel(out, 'frame', side > 0 ? floor : floor.reverse(), rail);
    }
  }
  panel(out, 'roof', [q(0, h, -1), q(1, h, -1), q(1, h, 1), q(0, h, 1)].reverse(), roof);
  panel(out, 'panel', [q(0, 0, -1), q(1, 0, -1), q(1, 0, 1), q(0, 0, 1)], shadow);
}

function juilliard(out, tier) {
  box(out, 'foundation', [-71.7, 0, -48.7], [64.8, 0.41, 52.7], pavement);
  structures.forEach((entry, i) => pavilion(out, tier, entry, i));
  bridge(out, tier, [-19, 26], [18, 31], 13.95, 4.1, 6.28);
  bridge(out, tier, [-28, -26], [13, -30], 13.7, 4.38, 6.74);
  bridge(out, tier, [-43, -12], [-48, 7], 12.4, 3.1, 5.38);
  bridge(out, tier, [39, -12], [42, 13], 13, 3.5, 6.24);
  bridge(out, tier, [-24, 17], [17, -14], 11.05, 3.75, 6.36);
}

export const buildMaster = (out) => juilliard(out, 'master');
export const buildDistrict = (out) => juilliard(out, 'district');
export const buildSkyline = (out) => juilliard(out, 'skyline');
