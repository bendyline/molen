/** Co-Arc's stepped Sandton tower with vertical concrete frame and recessed lobby. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  frame: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  plinth: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.84 },
  reveal: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.6 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'tower glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.25,
  },
};
const warm = [0.7, 0.62, 0.51],
  gray = [0.5, 0.49, 0.45],
  pale = [0.82, 0.74, 0.61],
  concrete = [0.59, 0.55, 0.48];
const window = [0.15, 0.26, 0.3],
  steel = [0.28, 0.32, 0.31],
  shadow = [0.09, 0.15, 0.17];
const tint = (c, f) => c.map((x) => x * f);
const shafts = [
  [22.5, 158.2, -17.5, 17.8, -13.8, 14.8, 32],
  [158.2, 183.3, -16.6, 16.7, -13.8, 13.4, 6],
  [183.3, 203.6, -15.3, 14.3, -12.85, 12.7, 5],
  [203.6, 218.4, -13.5, 11.8, -11.6, 10.42, 4],
  [218.4, 226.8, -9.5, 8.65, -9.75, 8.42, 2],
];
function panel(out, key, points, direction, color) {
  const n = normalFor(...points.slice(0, 3));
  const p =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function stories(out, section, mode) {
  const [y0, y1, x0, x1, z0, z1, h] = section;
  const elevations =
    mode === 2 ? h : mode === 1 ? Math.ceil(h * 0.76) : Math.max(2, Math.ceil(h / 7));
  const elevationsStep = (y1 - y0) / elevations;
  const sides = [
    [[0, 0, 1], (u, y, d) => [x0 + (x1 - x0) * u, y, z1 - d]],
    [[0, 0, -1], (u, y, d) => [x1 + (x0 - x1) * u, y, z0 + d]],
    [[1, 0, 0], (u, y, d) => [x1 - d, y, z1 + (z0 - z1) * u]],
    [[-1, 0, 0], (u, y, d) => [x0 + d, y, z0 + (z1 - z0) * u]],
  ];
  for (const [i, [direction, point]] of sides.entries()) {
    const n = mode === 2 ? (i < 2 ? 12 : 8) : mode === 1 ? (i < 2 ? 6 : 4) : 2;
    for (let v = 0; v < elevations; v++) {
      const floor = y0 + v * elevationsStep,
        ceiling = floor + elevationsStep;
      const spandrel = mode === 0 ? elevationsStep * 0.22 : 0.53;
      for (let j = 0; j < n; j++) {
        const l = j / n,
          r = (j + 1) / n,
          balcony = mode !== 0 && i === 0 && j >= 2 && j < n - 2 && v % 4 !== 0;
        const shift = balcony ? 0.52 : 0.12;
        panel(
          out,
          'glass',
          [
            point(l, floor + spandrel, shift),
            point(r, floor + spandrel, shift),
            point(r, ceiling, shift),
            point(l, ceiling, shift),
          ],
          direction,
          tint(balcony ? shadow : window, 0.84 + 0.066 * ((v * 9 + j * 7 + i) % 7)),
        );
        panel(
          out,
          'frame',
          [
            point(l, floor, 0),
            point(r, floor, 0),
            point(r, floor + spandrel, 0),
            point(l, floor + spandrel, 0),
          ],
          direction,
          tint(v % 7 === 0 ? gray : warm, 0.91 + 0.042 * (i % 3)),
        );
        if (balcony && mode === 2) {
          panel(
            out,
            'reveal',
            [
              point(l, floor + 0.69, 0.03),
              point(r, floor + 0.69, 0.03),
              point(r, floor + 0.82, 0.03),
              point(l, floor + 0.82, 0.03),
            ],
            direction,
            steel,
          );
        }
      }
    }
    for (let j = 0; j <= n; j++) {
      const at = j / n,
        thickness = j === 0 || j === n ? 0.019 : 0.0047;
      panel(
        out,
        j === 0 || j === n || j % 4 === 0 ? 'frame' : 'reveal',
        [
          point(at - thickness, y0, -0.095),
          point(at + thickness, y0, -0.095),
          point(at + thickness, y1, -0.095),
          point(at - thickness, y1, -0.095),
        ],
        direction,
        j % 4 === 0 ? pale : steel,
      );
    }
  }
  box(out, 'roof', [x0, y1 - 0.14, z0], [x1, y1, z1], gray);
}
function podium(out, mode) {
  box(out, 'plinth', [-25, 0, -19.4], [25.3, 0.52, 24], concrete);
  box(out, 'frame', [-20.7, 0.52, -18.4], [24.4, 17.2, -8.2], warm);
  box(out, 'frame', [-21.3, 8.8, -18.2], [23.7, 22.5, 12.4], warm);
  box(out, 'roof', [-21.7, 22.2, -18.7], [24.1, 22.6, 12.9], gray);
  box(out, 'glass', [-16.8, 0.52, -8.3], [16.6, 17.5, 14.45], tint(window, 0.91));
  for (const side of [-1, 1]) {
    const x = side * 20;
    box(out, 'plinth', [x - 2.8, 0.52, -8.4], [x + 2.8, 18.35, 15.52], pale);
  }
  box(out, 'reveal', [-17.5, 8.52, 14.52], [17.5, 8.86, 18.4], steel);
  box(out, 'roof', [-17.5, 17.65, 13.45], [17.5, 18.23, 18.4], gray);
  const bars = mode === 2 ? 21 : mode === 1 ? 12 : 6;
  for (let j = 0; j <= bars; j++) {
    const x = -16.8 + (j * 33.4) / bars;
    box(out, 'reveal', [x - 0.1, 0.59, 14.47], [x + 0.1, 17.52, 14.65], steel);
  }
}
function build(out, mode) {
  podium(out, mode);
  for (const section of shafts) stories(out, section, mode);
  box(out, 'frame', [-7.15, 226.76, -7.31], [6.95, 227.9, 6.39], pale);
  const x = -17.7;
  box(out, 'frame', [x - 0.57, 22.5, -11.8], [x + 0.57, 159.9, -8.2], pale);
  box(out, 'frame', [16.7, 22.5, 10.8], [18.24, 159.9, 13.3], pale);
  box(out, 'frame', [-16.94, 158.2, -9.4], [-15.84, 183.9, -5.9], pale);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
