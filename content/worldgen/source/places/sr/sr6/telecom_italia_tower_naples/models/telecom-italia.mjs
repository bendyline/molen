/** Torre Telecom Italia, the tall central office volume and two lower framing wings. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.28 },
  wall: { graph: 'concrete_panel', slot: 'wall', roughness: 0.78, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'smoky reflective office glazing',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.12,
  },
};
const glass = [0.24, 0.32, 0.32];
const dark = [0.24, 0.28, 0.27];
const trim = [0.43, 0.45, 0.42];
const stone = [0.56, 0.56, 0.51];
const roof = [0.37, 0.38, 0.35];

function boxAt(out, slot, x0, z0, x1, z1, y0, y1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function panel(out, slot, a, b, y0, y1, tint) {
  const p = [
    [b[0], y0, b[1]],
    [a[0], y0, a[1]],
    [a[0], y1, a[1]],
    [b[0], y1, b[1]],
  ];
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function wallGrid(out, level, [x0, z0, x1, z1], y0, y1, stories, tint = glass) {
  boxAt(out, 'glass', x0, z0, x1, z1, y0, y1, tint);
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [corners[i], corners[(i + 1) % 4]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const p = (t, o) => [a[0] + dx * t + (o * dz) / length, a[1] + dz * t - (o * dx) / length];
    const bays = Math.max(
      4,
      Math.round(length / (level === 'master' ? 2.5 : level === 'district' ? 3.4 : 5.8)),
    );
    const rows = Math.max(
      3,
      Math.round(stories * (level === 'master' ? 1 : level === 'district' ? 0.58 : 0.27)),
    );
    for (let j = 1; j < rows; j++) {
      const y = y0 + ((y1 - y0) * j) / rows;
      panel(out, 'metal', p(0, 0.024), p(1, 0.024), y - 0.16, y + 0.14, trim);
    }
    for (let j = 0; j <= bays; j++) {
      const t = j / bays;
      const width = (j === 0 || j === bays ? 0.65 : j % 3 === 0 ? 0.26 : 0.105) / length;
      panel(
        out,
        'metal',
        p(Math.max(0, t - width), 0.046),
        p(Math.min(1, t + width), 0.046),
        y0,
        y1,
        j % 3 === 0 ? trim : dark,
      );
    }
  }
  boxAt(out, 'metal', x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2, y1 - 0.38, y1 + 0.28, dark);
}
function build(out, level) {
  boxAt(out, 'plinth', -46, -26, 46, 26, 0, 1.5, stone);
  wallGrid(out, level, [-42, -22, -16, 23], 1.5, 24, 6, [0.28, 0.34, 0.34]);
  wallGrid(out, level, [17, -22, 42, 23], 1.5, 24, 6, [0.28, 0.34, 0.34]);
  wallGrid(out, level, [-23, -20, 23, 21], 1.5, 36, 9);
  boxAt(out, 'roof', -41.8, -21.8, -16.2, 22.8, 24, 24.45, roof);
  boxAt(out, 'roof', 17.2, -21.8, 41.8, 22.8, 24, 24.45, roof);
  wallGrid(out, level, [-16, -15, 16, 15], 35.5, 121.8, 23);
  boxAt(out, 'wall', -15.8, -14.8, 15.8, 14.8, 121.75, 126.4, dark);
  wallGrid(out, level, [-12.9, -12.4, 12.9, 12.4], 122.1, 126.1, 2, [0.2, 0.25, 0.25]);
  boxAt(out, 'metal', -13.8, -13.1, 13.8, 13.1, 126.4, 129, trim);
  boxAt(out, 'roof', -13.4, -12.7, 13.4, 12.7, 128.8, 129, roof);
  boxAt(out, 'metal', -13, 20.95, 13, 26.15, 5.7, 6.23, trim);
  boxAt(out, 'plinth', -13.8, 21.15, 13.8, 28.1, 0, 0.55, stone);
  if (level !== 'skyline') {
    for (const x of [-12, -8, -4, 4, 8, 12]) {
      boxAt(out, 'metal', x - 0.14, 24.59, x + 0.14, 24.89, 0.64, 6.05, trim);
    }
    for (const x of [-20.6, 20.6]) {
      boxAt(out, 'wall', x - 1.1, -15.5, x + 1.1, -13.8, 35.6, 37.7, stone);
    }
  }
}
export const buildMaster = layered((out) => build(out, 'master'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildSkyline = layered((out) => build(out, 'skyline'));
